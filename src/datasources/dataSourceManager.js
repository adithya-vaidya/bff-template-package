import axios from 'axios';

/**
 * DataSource Manager
 * Plugin architecture similar to AWS AppSync for dynamic datasource routing
 * 
 * Supports multiple datasource types:
 * - HTTP/HTTPS: RESTful APIs via axios
 * - GraphQL: GraphQL endpoints via HTTP POST
 * - Database: Native database connections (PostgreSQL, MySQL, MongoDB, etc.)
 * 
 * Environment variable format:
 * DATASOURCE_<NAME>=<TYPE>|<CONNECTION_STRING>|<TIMEOUT>|<RETRY_COUNT>
 * 
 * Examples:
 * - HTTP: DATASOURCE_USER_SERVICE=http|https://api.example.com|5000|3
 * - GraphQL: DATASOURCE_GRAPHQL_API=graphql|https://api.example.com/graphql|5000|3
 * - Database: DATASOURCE_USER_DB=database|postgres://user:pass@localhost:5432/db|5000|3
 * 
 * Note: Configuration is lazy-loaded on first use, allowing process.env to be
 * populated by dotenv before this module is imported
 */

class DataSourceManager {
  constructor() {
    this.dataSources = new Map();
    this._initialized = false;
  }

  /**
   * Ensure datasources are initialized from environment
   * Lazy initialization allows dotenv to load before this module is used
   */
  _ensureInitialized() {
    if (!this._initialized) {
      this.initializeDatasources();
      this._initialized = true;
    }
  }

  /**
   * Initialize all datasources from environment variables
   * Format: DATASOURCE_<NAME>=<TYPE>|<BASE_URL>|<TIMEOUT>|<RETRY_COUNT>
   */
  initializeDatasources() {
    const datasourcePattern = /^DATASOURCE_(.+)$/;
    let count = 0;

    Object.entries(process.env).forEach(([key, value]) => {
      const match = key.match(datasourcePattern);

      if (match && value) {
        // match[1] is the datasource name (e.g., USER_SERVICE from DATASOURCE_USER_SERVICE)
        // Preserve original casing in config, use lowercase key for case-insensitive lookup
        const rawName = String(match[1]);
        const keyName = rawName.toLowerCase();
        const [type = 'http', baseUrl = '', timeout, retryCount] = value.split('|');

        const datasourceConfig = {
          // Preserve original name exactly as provided in .env
          name: rawName,
          type: (type || 'http').toLowerCase(),
          baseUrl: (baseUrl || '').trim(),
          timeout: parseInt(timeout) || 5000,
          retryCount: parseInt(retryCount) || 3,
          headers: this.getDefaultHeaders()
        };

        // Store under lowercase key for case-insensitive lookup
        this.dataSources.set(keyName, datasourceConfig);
        console.log(`  ✓ DataSource: ${rawName} → ${datasourceConfig.baseUrl}`);
        count++;
      }
    });

    if (count === 0) {
      console.warn('⚠ No datasources configured in environment variables');
    } else {
      console.log(`✓ ${count} datasource(s) initialized`);
    }
  }

  /**
   * Get default headers for all datasource requests
   * 
   * @returns {Object} Default headers
   */
  getDefaultHeaders() {
    return {
      'Content-Type': 'application/json',
      'User-Agent': 'BFF-DataSourceManager/1.0.0'
    };
  }

  /**
   * Get datasource configuration by name (case-insensitive)
   * 
   * @param {string} name - Datasource name
   * @returns {Object} Datasource configuration
   * @throws {Error} If datasource not found
   */
  getDatasource(name) {
    this._ensureInitialized();
    const datasource = this.dataSources.get(String(name).toLowerCase());

    if (!datasource) {
      const available = Array.from(this.dataSources.values()).map(v => v.name).join(', ');
      throw new Error(`DataSource '${name}' not found. Available: ${available}`);
    }

    return datasource;
  }

  /**
   * List all available datasources
   * 
   * @returns {Array<Object>} Array of datasource metadata
   */
  listDatasources() {
    this._ensureInitialized();
    return Array.from(this.dataSources.values()).map(ds => ({
      name: ds.name,
      type: ds.type,
      baseUrl: ds.baseUrl,
      timeout: ds.timeout,
      retryCount: ds.retryCount
    }));
  }

  /**
   * Call a datasource with automatic retry logic and exponential backoff
   * Routes to appropriate handler based on datasource type
   * 
   * @param {string} datasourceName - Name of datasource to call
   * @param {Object} config - Request configuration (type-specific)
   * @returns {Promise<Object>} Response data with status and metadata
   * @throws {Error} If all retry attempts fail or datasource type unsupported
   */
  async callDatasource(datasourceName, config) {
    this._ensureInitialized();
    const datasource = this.getDatasource(datasourceName);

    // Route to appropriate handler based on type
    switch (datasource.type.toLowerCase()) {
      case 'http':
      case 'https':
        return this._callHttpDatasource(datasource, config);
      
      case 'graphql':
        return this._callGraphQLDatasource(datasource, config);
      
      case 'database':
        return this._callDatabaseDatasource(datasource, config);
      
      default:
        throw new Error(
          `Unsupported datasource type: '${datasource.type}'. ` +
          `Supported types: http, https, graphql, database`
        );
    }
  }

  /**
   * Call HTTP/HTTPS datasource with retry logic
   * 
   * Config properties:
   * - method: HTTP method (GET, POST, PUT, DELETE, PATCH)
   * - path: URL path (appended to baseUrl)
   * - data: Request body
   * - headers: Additional headers
   * - params: Query parameters
   * 
   * @private
   * @param {Object} datasource - Datasource configuration
   * @param {Object} config - Request configuration
   * @returns {Promise<Object>} Response with success, status, data, headers
   */
  async _callHttpDatasource(datasource, config) {
    const {
      method = 'GET',
      path = '',
      data = null,
      headers = {},
      params = null
    } = config;

    const url = `${datasource.baseUrl}${path}`;
    const mergedHeaders = { ...datasource.headers, ...headers };

    let lastError;

    // Retry logic with exponential backoff
    for (let attempt = 1; attempt <= datasource.retryCount; attempt++) {
      try {
        const response = await axios({
          method,
          url,
          data,
          headers: mergedHeaders,
          params,
          timeout: datasource.timeout
        });

        return {
          success: true,
          status: response.status,
          data: response.data,
          headers: response.headers,
          datasource: datasource.name,
          type: 'http'
        };
      } catch (error) {
        lastError = error;

        if (attempt < datasource.retryCount) {
          // Exponential backoff: 100ms, 200ms, 400ms, etc.
          const delay = Math.pow(2, attempt - 1) * 100;
          await new Promise(resolve => setTimeout(resolve, delay));
          console.warn(`Retry attempt ${attempt} for ${datasource.name}...`);
        }
      }
    }

    // All retries failed
    throw new Error(
      `HTTP DataSource call failed after ${datasource.retryCount} attempts. ` +
      `Error: ${lastError.message || 'Unknown error'}`
    );
  }

  /**
   * Call GraphQL datasource with retry logic
   * 
   * Config properties:
   * - query: GraphQL query string
   * - variables: Variables for GraphQL query
   * - headers: Additional headers
   * 
   * Example:
   * {
   *   "query": "query GetUser($id: ID!) { user(id: $id) { name email } }",
   *   "variables": { "id": "123" }
   * }
   * 
   * @private
   * @param {Object} datasource - Datasource configuration
   * @param {Object} config - Request configuration
   * @returns {Promise<Object>} Response with success, status, data
   */
  async _callGraphQLDatasource(datasource, config) {
    const {
      query = '',
      variables = {},
      headers = {}
    } = config;

    if (!query || query.trim().length === 0) {
      throw new Error('GraphQL query is required');
    }

    const mergedHeaders = {
      ...datasource.headers,
      ...headers,
      'Content-Type': 'application/json'
    };

    let lastError;

    // Retry logic with exponential backoff
    for (let attempt = 1; attempt <= datasource.retryCount; attempt++) {
      try {
        const response = await axios({
          method: 'POST',
          url: datasource.baseUrl,
          data: {
            query,
            variables
          },
          headers: mergedHeaders,
          timeout: datasource.timeout
        });

        // Check for GraphQL errors in response
        if (response.data.errors) {
          const errorMessages = response.data.errors
            .map(err => err.message)
            .join('; ');
          throw new Error(`GraphQL Error: ${errorMessages}`);
        }

        return {
          success: true,
          status: response.status,
          data: response.data.data,
          headers: response.headers,
          datasource: datasource.name,
          type: 'graphql'
        };
      } catch (error) {
        lastError = error;

        if (attempt < datasource.retryCount) {
          // Exponential backoff: 100ms, 200ms, 400ms, etc.
          const delay = Math.pow(2, attempt - 1) * 100;
          await new Promise(resolve => setTimeout(resolve, delay));
          console.warn(`Retry attempt ${attempt} for ${datasource.name}...`);
        }
      }
    }

    // All retries failed
    throw new Error(
      `GraphQL DataSource call failed after ${datasource.retryCount} attempts. ` +
      `Error: ${lastError.message || 'Unknown error'}`
    );
  }

  /**
   * Call Database datasource with retry logic
   * 
   * Supports PostgreSQL, MySQL, MongoDB, and other database types via connection string
   * 
   * Config properties:
   * - query: SQL query or database command
   * - params: Query parameters (for parameterized queries)
   * - operation: Optional operation type ('query', 'execute', 'insert', 'update', 'delete')
   * 
   * Note: Requires appropriate driver to be installed:
   * - PostgreSQL: 'pg' package
   * - MySQL: 'mysql2' or 'mysql' package
   * - MongoDB: 'mongodb' package
   * - Others: appropriate driver package
   * 
   * Example (PostgreSQL):
   * {
   *   "query": "SELECT * FROM users WHERE id = $1",
   *   "params": [123],
   *   "operation": "query"
   * }
   * 
   * Example (MongoDB):
   * {
   *   "query": "db.users.findOne",
   *   "params": [{ _id: "123" }],
   *   "operation": "query"
   * }
   * 
   * @private
   * @param {Object} datasource - Datasource configuration with connection string
   * @param {Object} config - Request configuration
   * @returns {Promise<Object>} Response with success, status, data
   */
  async _callDatabaseDatasource(datasource, config) {
    const {
      query = '',
      params = [],
      operation = 'query'
    } = config;

    if (!query || query.trim().length === 0) {
      throw new Error('Database query is required');
    }

    let lastError;

    // Retry logic with exponential backoff
    for (let attempt = 1; attempt <= datasource.retryCount; attempt++) {
      try {
        // Parse connection string to determine database type and connection details
        const connectionUrl = new URL(datasource.baseUrl);
        const dbType = connectionUrl.protocol.replace(':', '').toLowerCase();

        let result;

        // Route to appropriate database handler
        switch (dbType) {
          case 'postgresql':
          case 'postgres':
            result = await this._executePostgresQuery(datasource.baseUrl, query, params, datasource.timeout);
            break;

          case 'mysql':
            result = await this._executeMysqlQuery(datasource.baseUrl, query, params, datasource.timeout);
            break;

          case 'mongodb':
            result = await this._executeMongoQuery(datasource.baseUrl, query, params, datasource.timeout);
            break;

          default:
            throw new Error(
              `Unsupported database type: '${dbType}'. ` +
              `Supported: postgresql, mysql, mongodb`
            );
        }

        return {
          success: true,
          status: 200,
          data: result,
          datasource: datasource.name,
          type: 'database',
          operation: operation
        };
      } catch (error) {
        lastError = error;

        if (attempt < datasource.retryCount) {
          // Exponential backoff: 100ms, 200ms, 400ms, etc.
          const delay = Math.pow(2, attempt - 1) * 100;
          await new Promise(resolve => setTimeout(resolve, delay));
          console.warn(`Retry attempt ${attempt} for ${datasource.name}...`);
        }
      }
    }

    // All retries failed
    throw new Error(
      `Database DataSource call failed after ${datasource.retryCount} attempts. ` +
      `Error: ${lastError.message || 'Unknown error'}`
    );
  }

  /**
   * Execute PostgreSQL query
   * Requires 'pg' package to be installed
   * 
   * @private
   * @param {string} connectionString - PostgreSQL connection string
   * @param {string} query - SQL query
   * @param {Array} params - Query parameters
   * @param {number} timeout - Query timeout in ms
   * @returns {Promise<Array|Object>} Query result rows
   */
  async _executePostgresQuery(connectionString, query, params, timeout) {
    try {
      const pg = await import('pg');
      const { Client } = pg.default;
      const client = new Client({ connectionString });

      await Promise.race([
        client.connect(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Connection timeout')), timeout)
        )
      ]);

      try {
        const queryPromise = client.query(query, params);
        const result = await Promise.race([
          queryPromise,
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Query timeout')), timeout)
          )
        ]);

        return result.rows;
      } finally {
        await client.end();
      }
    } catch (error) {
      if (error.code === 'MODULE_NOT_FOUND' || error.message.includes('pg')) {
        throw new Error(
          "PostgreSQL datasource requires 'pg' package. Install with: npm install pg"
        );
      }
      throw error;
    }
  }

  /**
   * Execute MySQL query
   * Requires 'mysql2/promise' package to be installed
   * 
   * @private
   * @param {string} connectionString - MySQL connection string
   * @param {string} query - SQL query
   * @param {Array} params - Query parameters
   * @param {number} timeout - Query timeout in ms
   * @returns {Promise<Array>} Query result rows
   */
  async _executeMysqlQuery(connectionString, query, params, timeout) {
    try {
      const mysql = await import('mysql2/promise');
      const connection = await Promise.race([
        mysql.createConnection(connectionString),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Connection timeout')), timeout)
        )
      ]);

      try {
        const queryPromise = connection.execute(query, params);
        const [rows] = await Promise.race([
          queryPromise,
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Query timeout')), timeout)
          )
        ]);

        return rows;
      } finally {
        await connection.end();
      }
    } catch (error) {
      if (error.code === 'MODULE_NOT_FOUND' || error.message.includes('mysql')) {
        throw new Error(
          "MySQL datasource requires 'mysql2' package. Install with: npm install mysql2"
        );
      }
      throw error;
    }
  }

  /**
   * Execute MongoDB query
   * Requires 'mongodb' package to be installed
   * 
   * Supports any MongoDB collection operation dynamically:
   * - findOne, find, insertOne, insertMany, updateOne, updateMany, deleteOne, deleteMany, etc.
   * 
   * Query format: "collectionName.operation"
   * Params format: Array of arguments to pass to the operation
   * 
   * Examples:
   * - Query: "users.findOne", Params: [{ _id: "123" }]
   * - Query: "users.find", Params: [{ status: "active" }]
   * - Query: "users.updateOne", Params: [{ _id: "123" }, { $set: { status: "inactive" } }]
   * 
   * @private
   * @param {string} connectionString - MongoDB connection string
   * @param {string} query - MongoDB operation in format "collectionName.operation"
   * @param {Array} params - Operation parameters
   * @param {number} timeout - Query timeout in ms
   * @returns {Promise<Object|Array>} Query result
   */
  async _executeMongoQuery(connectionString, query, params, timeout) {
    try {
      const mongodb = await import('mongodb');
      const { MongoClient } = mongodb;

      const client = new MongoClient(connectionString, { serverSelectionTimeoutMS: timeout });

      await Promise.race([
        client.connect(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Connection timeout')), timeout)
        )
      ]);

      try {
        // Parse query format: "collectionName.operation"
        const [collectionName, operation] = query.split('.');
        
        if (!collectionName || !operation) {
          throw new Error(
            `Invalid MongoDB query format. Expected "collectionName.operation", got "${query}"`
          );
        }

        const db = client.db();
        const collection = db.collection(collectionName);

        // Dynamically call the operation on the collection
        // This allows any MongoDB collection method to be called without code changes
        if (typeof collection[operation] !== 'function') {
          throw new Error(
            `Unsupported MongoDB operation: '${operation}' on collection '${collectionName}'`
          );
        }

        // Execute the operation with provided parameters
        const result = await Promise.race([
          collection[operation](...params),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Query timeout')), timeout)
          )
        ]);

        return result;
      } finally {
        await client.close();
      }
    } catch (error) {
      if (error.code === 'MODULE_NOT_FOUND' || error.message.includes('mongodb')) {
        throw new Error(
          "MongoDB datasource requires 'mongodb' package. Install with: npm install mongodb"
        );
      }
      throw error;
    }
  }

  /**
   * Register a new datasource at runtime
   * 
   * @param {string} name - Datasource name
   * @param {Object} config - Datasource configuration
   * @param {string} config.baseUrl - Base URL for datasource
   * @param {string} config.type - Datasource type (default: 'http')
   * @param {number} config.timeout - Request timeout in ms (default: 5000)
   * @param {number} config.retryCount - Number of retry attempts (default: 3)
   * @param {Object} config.headers - Custom headers
   */
  registerDatasource(name, config) {
    this._ensureInitialized();
    const datasourceConfig = {
      name: String(name).toLowerCase(),
      type: (config.type || 'http').toLowerCase(),
      baseUrl: config.baseUrl,
      timeout: config.timeout || 5000,
      retryCount: config.retryCount || 3,
      headers: { ...this.getDefaultHeaders(), ...(config.headers || {}) }
    };
    
    this.dataSources.set(String(name).toLowerCase(), datasourceConfig);
    console.log(`✓ DataSource registered: ${name}`);
  }

  /**
   * Unregister a datasource
   * 
   * @param {string} name - Datasource name
   * @returns {boolean} True if unregistered, false if not found
   */
  unregisterDatasource(name) {
    this._ensureInitialized();
    const deleted = this.dataSources.delete(String(name).toLowerCase());
    if (deleted) {
      console.log(`✓ DataSource unregistered: ${name}`);
    }
    return deleted;
  }
}

// Export singleton instance
export const dataSourceManager = new DataSourceManager();
