# DataSource Types Guide

The DataSourceManager supports three datasource types for different backend services:

- **HTTP/HTTPS** - RESTful APIs
- **GraphQL** - GraphQL endpoints
- **Database** - Direct database connections

## Environment Configuration

Environment variables format:
```
DATASOURCE_<NAME>=<TYPE>|<CONNECTION_STRING>|<TIMEOUT>|<RETRY_COUNT>
```

### Parameters:
- `<NAME>` - Datasource identifier (e.g., USER_SERVICE, GRAPHQL_API)
- `<TYPE>` - One of: `http`, `https`, `graphql`, `database`
- `<CONNECTION_STRING>` - Type-specific connection details
- `<TIMEOUT>` - Request timeout in milliseconds (default: 5000)
- `<RETRY_COUNT>` - Number of retry attempts (default: 3)

---

## 1. HTTP/HTTPS Datasources

For RESTful APIs using HTTP or HTTPS protocols.

### Configuration

```bash
DATASOURCE_USER_SERVICE=http|https://api.example.com|5000|3
DATASOURCE_POSTS_API=https|https://api.posts.io|8000|2
```

### Usage Example

```javascript
const result = await dataSourceManager.callDatasource('USER_SERVICE', {
  method: 'GET',
  path: '/users/123',
  headers: { 'Authorization': 'Bearer token' },
  params: { include: 'profile' }
});
// Returns: { success: true, status: 200, data: {...}, datasource: 'USER_SERVICE', type: 'http' }
```

### Request Configuration

```javascript
{
  method: 'GET',              // HTTP method: GET, POST, PUT, DELETE, PATCH
  path: '/users/123',         // URL path appended to baseUrl
  data: null,                 // Request body (for POST, PUT, PATCH)
  headers: {},                // Additional headers
  params: null                // Query parameters
}
```

### Examples

**GET Request with Query Parameters:**
```javascript
await dataSourceManager.callDatasource('USER_SERVICE', {
  method: 'GET',
  path: '/users',
  params: { page: 1, limit: 10, status: 'active' }
});
```

**POST Request with Body:**
```javascript
await dataSourceManager.callDatasource('USER_SERVICE', {
  method: 'POST',
  path: '/users',
  data: {
    name: 'John Doe',
    email: 'john@example.com'
  }
});
```

**POST with Headers:**
```javascript
await dataSourceManager.callDatasource('USER_SERVICE', {
  method: 'POST',
  path: '/auth/login',
  data: { username: 'user', password: 'pass' },
  headers: { 'X-API-Key': 'secret-key' }
});
```

---

## 2. GraphQL Datasources

For GraphQL API endpoints.

### Configuration

```bash
DATASOURCE_GRAPHQL_API=graphql|https://api.example.com/graphql|5000|3
DATASOURCE_GITHUB_API=graphql|https://api.github.com/graphql|8000|2
```

### Usage Example

```javascript
const result = await dataSourceManager.callDatasource('GRAPHQL_API', {
  query: `
    query GetUser($id: ID!) {
      user(id: $id) {
        id
        name
        email
        posts {
          id
          title
        }
      }
    }
  `,
  variables: { id: '123' }
});
// Returns: { success: true, status: 200, data: {...}, datasource: 'GRAPHQL_API', type: 'graphql' }
```

### Request Configuration

```javascript
{
  query: `<GraphQL query string>`,      // GraphQL query (required)
  variables: {},                         // Query variables
  headers: {}                            // Additional headers (e.g., authorization)
}
```

### Examples

**Simple Query:**
```javascript
await dataSourceManager.callDatasource('GRAPHQL_API', {
  query: `
    {
      users {
        id
        name
        email
      }
    }
  `
});
```

**Query with Variables:**
```javascript
await dataSourceManager.callDatasource('GRAPHQL_API', {
  query: `
    query GetUserWithPosts($userId: ID!, $limit: Int) {
      user(id: $userId) {
        name
        email
        posts(limit: $limit) {
          title
          createdAt
        }
      }
    }
  `,
  variables: {
    userId: '123',
    limit: 10
  }
});
```

**Mutation:**
```javascript
await dataSourceManager.callDatasource('GRAPHQL_API', {
  query: `
    mutation CreateUser($input: UserInput!) {
      createUser(input: $input) {
        id
        name
        email
      }
    }
  `,
  variables: {
    input: {
      name: 'Jane Doe',
      email: 'jane@example.com'
    }
  }
});
```

**With Authorization Header:**
```javascript
await dataSourceManager.callDatasource('GITHUB_API', {
  query: `
    query {
      viewer {
        name
        repositories(first: 10) {
          nodes {
            name
            url
          }
        }
      }
    }
  `,
  headers: {
    'Authorization': 'Bearer github-token-here'
  }
});
```

---

## 3. Database Datasources

For direct database connections using native drivers.

### Supported Databases

- **PostgreSQL** - Connection string: `postgresql://user:password@host:port/database`
- **MySQL** - Connection string: `mysql://user:password@host:port/database`
- **MongoDB** - Connection string: `mongodb://user:password@host:port/database`

### Installation

Before using database datasources, install the required driver:

```bash
# PostgreSQL
npm install pg

# MySQL
npm install mysql2

# MongoDB
npm install mongodb
```

### Configuration

```bash
# PostgreSQL
DATASOURCE_USER_DB=database|postgresql://user:password@localhost:5432/mydb|5000|3

# MySQL
DATASOURCE_PRODUCT_DB=database|mysql://user:password@localhost:3306/mydb|5000|3

# MongoDB
DATASOURCE_MONGO_DB=database|mongodb://user:password@localhost:27017/mydb|5000|3
```

### Usage Example

#### PostgreSQL

```javascript
const result = await dataSourceManager.callDatasource('USER_DB', {
  query: 'SELECT * FROM users WHERE id = $1',
  params: [123],
  operation: 'query'
});
// Returns: { success: true, status: 200, data: [...], datasource: 'USER_DB', type: 'database', operation: 'query' }
```

#### MySQL

```javascript
const result = await dataSourceManager.callDatasource('PRODUCT_DB', {
  query: 'SELECT * FROM products WHERE category = ?',
  params: ['electronics'],
  operation: 'query'
});
```

#### MongoDB

```javascript
const result = await dataSourceManager.callDatasource('MONGO_DB', {
  query: 'users.findOne',
  params: [{ _id: '123' }],
  operation: 'query'
});
```

### Request Configuration

```javascript
{
  query: '<SQL query or MongoDB operation>',  // Query/operation (required)
  params: [],                                  // Query parameters
  operation: 'query'                           // Operation type: query, execute, insert, update, delete
}
```

### Database-Specific Examples

#### PostgreSQL

**SELECT Query:**
```javascript
await dataSourceManager.callDatasource('USER_DB', {
  query: 'SELECT id, name, email FROM users WHERE status = $1 ORDER BY created_at DESC',
  params: ['active']
});
```

**INSERT Query:**
```javascript
await dataSourceManager.callDatasource('USER_DB', {
  query: 'INSERT INTO users (name, email, status) VALUES ($1, $2, $3) RETURNING id',
  params: ['John Doe', 'john@example.com', 'active'],
  operation: 'insert'
});
```

**UPDATE Query:**
```javascript
await dataSourceManager.callDatasource('USER_DB', {
  query: 'UPDATE users SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
  params: ['inactive', 123],
  operation: 'update'
});
```

**DELETE Query:**
```javascript
await dataSourceManager.callDatasource('USER_DB', {
  query: 'DELETE FROM users WHERE id = $1',
  params: [123],
  operation: 'delete'
});
```

#### MySQL

**SELECT with JOIN:**
```javascript
await dataSourceManager.callDatasource('PRODUCT_DB', {
  query: `
    SELECT p.id, p.name, p.price, c.category_name
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE p.price > ? AND c.category_name = ?
  `,
  params: [100, 'electronics']
});
```

**INSERT with AUTO_INCREMENT:**
```javascript
await dataSourceManager.callDatasource('PRODUCT_DB', {
  query: 'INSERT INTO products (name, price, category_id) VALUES (?, ?, ?)',
  params: ['Laptop', 999.99, 1],
  operation: 'insert'
});
```

#### MongoDB

**FindOne:**
```javascript
await dataSourceManager.callDatasource('MONGO_DB', {
  query: 'users.findOne',
  params: [{ email: 'user@example.com' }]
});
```

**Find Multiple:**
```javascript
await dataSourceManager.callDatasource('MONGO_DB', {
  query: 'users.find',
  params: [{ status: 'active' }]
});
```

**InsertOne:**
```javascript
await dataSourceManager.callDatasource('MONGO_DB', {
  query: 'users.insertOne',
  params: [{
    name: 'Jane Doe',
    email: 'jane@example.com',
    created_at: new Date()
  }],
  operation: 'insert'
});
```

**UpdateOne:**
```javascript
await dataSourceManager.callDatasource('MONGO_DB', {
  query: 'users.updateOne',
  params: [
    { _id: '123' },
    { $set: { status: 'active', updated_at: new Date() } }
  ],
  operation: 'update'
});
```

**DeleteOne:**
```javascript
await dataSourceManager.callDatasource('MONGO_DB', {
  query: 'users.deleteOne',
  params: [{ _id: '123' }],
  operation: 'delete'
});
```

---

## Error Handling

All datasource calls use exponential backoff retry logic:

```javascript
try {
  const result = await dataSourceManager.callDatasource('USER_SERVICE', config);
  console.log('Success:', result.data);
} catch (error) {
  console.error('DataSource call failed:', error.message);
  // Error messages include:
  // - Timeout errors
  // - Connection errors
  // - Validation errors (missing query, etc.)
  // - Database/API specific errors
}
```

---

## Usage in Resolver System

DataSources can be used with the resolver system for complex data orchestration:

```javascript
// Single datasource call (unit resolver)
const unitResolver = {
  type: 'unit',
  datasource: 'USER_SERVICE',
  method: 'GET',
  path: '/users/123'
};

// Multiple datasource calls (pipeline resolver)
const pipelineResolver = {
  type: 'pipeline',
  steps: [
    {
      name: 'getUser',
      datasource: 'USER_DB',
      query: 'SELECT * FROM users WHERE id = $1',
      params: ['$input.userId']
    },
    {
      name: 'getUserPosts',
      datasource: 'POST_API',
      method: 'GET',
      path: '/posts?userId=$prev.id'
    },
    {
      name: 'enrichWithComments',
      datasource: 'GRAPHQL_API',
      query: `
        query GetComments($postId: ID!) {
          comments(postId: $postId) { id, text, author }
        }
      `,
      variables: { postId: '$steps.getUserPosts.id' }
    }
  ]
};
```

---

## Performance Tips

1. **Connection Pooling** - For database datasources, connection pooling is handled by the drivers (pg, mysql2, mongodb)

2. **Query Optimization** - Use indexes and efficient queries for database operations

3. **Retry Strategy** - Adjust `RETRY_COUNT` based on service reliability:
   - Reliable services: 1-2 retries
   - Unreliable services: 3-5 retries

4. **Timeouts** - Set appropriate timeouts:
   - HTTP APIs: 5000-10000ms
   - Database queries: 10000-30000ms depending on query complexity
   - GraphQL: 5000-10000ms

5. **Caching** - Use resolver-level caching for frequently accessed data

---

## Troubleshooting

### "Unsupported datasource type" Error
- Verify the datasource type is one of: `http`, `https`, `graphql`, `database`
- Check environment variable configuration

### "DataSource not found" Error
- Verify the datasource name matches the environment variable (case-insensitive)
- Check that environment variables are loaded before the app starts

### Database Connection Errors
- Verify driver is installed: `npm install <driver-name>`
- Check connection string format and credentials
- Ensure database server is running and accessible

### GraphQL Errors
- Verify query syntax is valid GraphQL
- Check GraphQL endpoint security (authentication requirements)
- Review error messages from GraphQL response

### HTTP/HTTPS Errors
- Check API endpoint URL and path
- Verify authentication headers if required
- Check network connectivity

---

## Advanced Usage

### Custom Headers for Authentication

```javascript
// HTTP with Bearer token
await dataSourceManager.callDatasource('SECURE_API', {
  method: 'GET',
  path: '/data',
  headers: {
    'Authorization': 'Bearer eyJhbGc...'
  }
});

// GraphQL with API key
await dataSourceManager.callDatasource('GRAPHQL_API', {
  query: '{ users { id name } }',
  headers: {
    'X-API-Key': 'secret-key'
  }
});
```

### Runtime Datasource Registration

```javascript
import { dataSourceManager } from '@apphelix/bff-core';

// Register datasource at runtime
dataSourceManager.registerDatasource('CUSTOM_API', {
  type: 'http',
  baseUrl: 'https://custom.api.com',
  timeout: 8000,
  retryCount: 2
});

// Use the registered datasource
await dataSourceManager.callDatasource('CUSTOM_API', {
  method: 'GET',
  path: '/data'
});
```

### Listing Available Datasources

```javascript
const datasources = dataSourceManager.listDatasources();
console.log(datasources);
// Output:
// [
//   { name: 'USER_SERVICE', type: 'http', baseUrl: 'https://...', timeout: 5000, retryCount: 3 },
//   { name: 'GRAPHQL_API', type: 'graphql', baseUrl: 'https://...', timeout: 5000, retryCount: 3 },
//   { name: 'USER_DB', type: 'database', baseUrl: 'postgresql://...', timeout: 5000, retryCount: 3 }
// ]
```
