# AppSync-like Resolver System

This package now includes an AWS AppSync-inspired resolver system with **unit** and **pipeline** resolvers.

## Features

- **Unit Resolvers** - Single datasource call
- **Pipeline Resolvers** - Multiple sequential datasource calls with context passing
- **Variable Substitution** - Reference previous step outputs and input fields
- **Caching** - Cache entire pipeline results or individual steps
- **Error Handling** - Fail fast or continue on errors
- **Debugging** - Test endpoint for troubleshooting

## Concepts

### Unit Resolver
A unit resolver executes a single datasource call.

```json
{
  "type": "unit",
  "datasource": "USER_SERVICE",
  "method": "GET",
  "path": "/users/1",
  "isToBeCached": true,
  "cachingKeys": "users:1"
}
```

### Pipeline Resolver
A pipeline resolver executes multiple datasource calls in sequence. Each step can:
- Call the same or different datasource
- Reference output from previous steps
- Reference input fields
- Have its own caching configuration

```json
{
  "type": "pipeline",
  "steps": [
    {
      "name": "getUser",
      "datasource": "USER_SERVICE",
      "method": "GET",
      "path": "/users/1"
    },
    {
      "name": "getUserPosts",
      "datasource": "POST_SERVICE",
      "method": "GET",
      "path": "/posts?userId=$prev.id"
    }
  ]
}
```

## Variable Substitution

Three types of variables are supported:

### $prev
Reference the output from the previous step.

```json
{
  "name": "step2",
  "datasource": "POST_SERVICE",
  "path": "/posts?userId=$prev.id"
}
```

### $steps.stepName
Reference output from a specific named step.

```json
{
  "name": "step3",
  "datasource": "COMMENT_SERVICE",
  "path": "/comments?postId=$steps.step2[0].id"
}
```

### $input.fieldName
Reference fields from the request input.

```json
{
  "name": "step1",
  "datasource": "USER_SERVICE",
  "path": "/users/$input.userId"
}
```

## API Endpoints

### POST /api/resolvers
Execute a resolver (unit or pipeline). Supports caching.

**Request:**
```bash
curl -X POST http://localhost:3000/api/resolvers \
  -H "Content-Type: application/json" \
  -d '{
    "type": "unit",
    "datasource": "USER_SERVICE",
    "method": "GET",
    "path": "/users/1"
  }'
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00.000Z",
    "type": "unit",
    "fromCache": false,
    "cached": false
  }
}
```

### POST /api/resolvers/test
Test a resolver without caching. Useful for debugging pipelines.

**Request:**
```bash
curl -X POST http://localhost:3000/api/resolvers/test \
  -H "Content-Type: application/json" \
  -d '{
    "type": "pipeline",
    "steps": [
      {
        "name": "getUser",
        "datasource": "USER_SERVICE",
        "method": "GET",
        "path": "/users/1"
      }
    ]
  }'
```

**Response includes execution details:**
```json
{
  "status": "success",
  "data": {...},
  "meta": {
    "type": "pipeline",
    "resolverChain": [
      {
        "name": "getUser",
        "success": true,
        "datasource": "USER_SERVICE",
        "fromCache": false
      }
    ]
  }
}
```

### GET /api/resolvers/docs
Get resolver documentation and examples.

## Examples

### Example 1: Simple Unit Resolver

Get a user from USER_SERVICE:

```bash
curl -X POST http://localhost:3000/api/resolvers \
  -H "Content-Type: application/json" \
  -d '{
    "type": "unit",
    "datasource": "USER_SERVICE",
    "method": "GET",
    "path": "/users/1",
    "isToBeCached": true,
    "cachingKeys": "user:1"
  }'
```

### Example 2: Pipeline - User with Posts

Get a user, then get their posts:

```bash
curl -X POST http://localhost:3000/api/resolvers \
  -H "Content-Type: application/json" \
  -d '{
    "type": "pipeline",
    "steps": [
      {
        "name": "getUser",
        "datasource": "USER_SERVICE",
        "method": "GET",
        "path": "/users/1",
        "isToBeCached": true,
        "cachingKeys": "user:1"
      },
      {
        "name": "getUserPosts",
        "datasource": "POST_SERVICE",
        "method": "GET",
        "path": "/posts?userId=$prev.id"
      }
    ]
  }'
```

### Example 3: Pipeline - Nested Resources

Get user → posts → comments:

```json
{
  "type": "pipeline",
  "steps": [
    {
      "name": "getUser",
      "datasource": "USER_SERVICE",
      "method": "GET",
      "path": "/users/1"
    },
    {
      "name": "getUserPosts",
      "datasource": "POST_SERVICE",
      "method": "GET",
      "path": "/posts?userId=$prev.id"
    },
    {
      "name": "getPostComments",
      "datasource": "COMMENT_SERVICE",
      "method": "GET",
      "path": "/comments?postId=$steps.getUserPosts[0].id"
    }
  ]
}
```

### Example 4: Pipeline with Input Variables

Pass input through multiple steps:

```json
{
  "type": "pipeline",
  "userId": 123,
  "steps": [
    {
      "name": "getUser",
      "datasource": "USER_SERVICE",
      "method": "GET",
      "path": "/users/$input.userId"
    },
    {
      "name": "getUserProfile",
      "datasource": "PROFILE_SERVICE",
      "method": "GET",
      "path": "/profiles/$prev.profileId"
    }
  ]
}
```

### Example 5: Pipeline with POST Request

Create a comment on a post:

```json
{
  "type": "pipeline",
  "steps": [
    {
      "name": "getPost",
      "datasource": "POST_SERVICE",
      "method": "GET",
      "path": "/posts/1"
    },
    {
      "name": "createComment",
      "datasource": "COMMENT_SERVICE",
      "method": "POST",
      "path": "/comments",
      "body": {
        "postId": "$prev.id",
        "text": "Great post!",
        "author": "user123"
      }
    }
  ]
}
```

### Example 6: Pipeline with Error Handling

Continue on errors instead of failing fast:

```json
{
  "type": "pipeline",
  "onError": "continue",
  "steps": [
    {
      "name": "getUser",
      "datasource": "USER_SERVICE",
      "method": "GET",
      "path": "/users/1"
    },
    {
      "name": "getOptionalData",
      "datasource": "OPTIONAL_SERVICE",
      "method": "GET",
      "path": "/optional/1"
    }
  ]
}
```

### Example 7: Caching Pipeline Results

Cache the entire pipeline output:

```json
{
  "type": "pipeline",
  "isToBeCached": true,
  "cachingKeys": "user:1:full_profile",
  "steps": [
    {
      "name": "getUser",
      "datasource": "USER_SERVICE",
      "method": "GET",
      "path": "/users/1"
    },
    {
      "name": "getUserPosts",
      "datasource": "POST_SERVICE",
      "method": "GET",
      "path": "/posts?userId=$prev.id"
    }
  ]
}
```

## Configuration

### Environment Variables

No additional environment variables are required. Resolvers use the same datasource configuration as regular datasource calls:

```env
DATASOURCE_USER_SERVICE=http|https://api.example.com/users|5000|3
DATASOURCE_POST_SERVICE=http|https://api.example.com/posts|5000|3
DATASOURCE_COMMENT_SERVICE=http|https://api.example.com/comments|5000|3
```

## Error Handling

### Unit Resolver Errors

If a unit resolver fails:

```json
{
  "status": "error",
  "message": "DataSource call failed: Connection timeout"
}
```

### Pipeline Error Handling

Default behavior (`onError: "failFast"`):
```json
{
  "status": "error",
  "message": "Pipeline failed at step 'step2': Connection timeout",
  "steps": [
    {"name": "step1", "success": true, "data": {...}},
    {"name": "step2", "success": false, "error": "Connection timeout"}
  ]
}
```

With `onError: "continue"`, failed steps are logged but pipeline continues:
```json
{
  "status": "success",
  "data": {...},
  "steps": [
    {"name": "step1", "success": true, "data": {...}},
    {"name": "step2", "success": false, "error": "Connection timeout"},
    {"name": "step3", "success": true, "data": {...}}
  ]
}
```

## Caching Strategy

### Unit Resolver Caching
Individual unit resolver results are cached:
```json
{
  "type": "unit",
  "datasource": "USER_SERVICE",
  "method": "GET",
  "path": "/users/1",
  "isToBeCached": true,
  "cachingKeys": "user:1"
}
```

### Step-level Caching
Cache individual pipeline steps:
```json
{
  "type": "pipeline",
  "steps": [
    {
      "name": "getUser",
      "isToBeCached": true,
      "cachingKeys": "user:1"
    }
  ]
}
```

### Pipeline-level Caching
Cache entire pipeline output:
```json
{
  "type": "pipeline",
  "isToBeCached": true,
  "cachingKeys": "user:1:full",
  "steps": [...]
}
```

## Performance Tips

1. **Cache frequently accessed pipelines** - Use pipeline-level caching for complex multi-step resolvers
2. **Cache intermediate steps** - Cache expensive steps individually
3. **Use unit resolvers when possible** - Less overhead than pipelines
4. **Optimize datasource order** - Put fast datasources first in pipelines
5. **Implement circuit breakers** - For failing datasources with `onError: "continue"`

## Debugging

### Test Endpoint

Use `/api/resolvers/test` to debug without affecting cache:

```bash
curl -X POST http://localhost:3000/api/resolvers/test \
  -H "Content-Type: application/json" \
  -d '{
    "type": "pipeline",
    "steps": [...]
  }'
```

### Check Resolver Docs

Get documentation and examples:

```bash
curl http://localhost:3000/api/resolvers/docs
```

## Advanced Usage

### Using in Code

```javascript
import { executeResolver, executeUnitResolver, executePipelineResolver } from '@apphelix/bff-core';

// Execute unit resolver
const unitResult = await executeUnitResolver({
  datasource: 'USER_SERVICE',
  method: 'GET',
  path: '/users/1'
}, {});

// Execute pipeline resolver
const pipelineResult = await executePipelineResolver({
  steps: [
    {
      name: 'getUser',
      datasource: 'USER_SERVICE',
      method: 'GET',
      path: '/users/1'
    }
  ]
}, {});

// Execute any resolver
const result = await executeResolver({
  type: 'unit',
  datasource: 'USER_SERVICE',
  method: 'GET',
  path: '/users/1'
}, {});
```

## Limitations

- Variable substitution is text-based (uses regex replacement)
- Deep nested object access (e.g., `$prev.user.profile.name`) requires string manipulation
- Circular references between steps are not detected
- Maximum pipeline length is limited by recursion/iteration (practically unlimited)

## Future Enhancements

- Caching of intermediate results for reuse
- Parallel step execution for independent steps
- GraphQL-like field selection (only fetch needed fields)
- Response transformation between steps
- Conditional step execution (if/else logic)
- Loop support (map over arrays)
