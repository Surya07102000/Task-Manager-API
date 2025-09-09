const axios = require('axios');

const BASE_URL = 'http://localhost:4000';

async function testAPI() {
  try {
    console.log('🧪 Testing Task Manager API...\n');

    // 1. Test server health
    console.log('1. Testing server health...');
    const health = await axios.get(`${BASE_URL}/`);
    console.log('✅ Server is running:', health.data.message);

    // 2. Register a user
    console.log('\n2. Registering a test user...');
    const registerResponse = await axios.post(`${BASE_URL}/api/v1/auth/register`, {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('✅ User registered:', registerResponse.data.user.name);
    const token = registerResponse.data.token;

    // 3. Create a task
    console.log('\n3. Creating a test task...');
    const taskResponse = await axios.post(`${BASE_URL}/api/v1/tasks`, {
      title: 'Test Task',
      description: 'This is a test task created via API'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Task created:', taskResponse.data.title);

    // 4. Get tasks
    console.log('\n4. Fetching tasks...');
    const tasksResponse = await axios.get(`${BASE_URL}/api/v1/tasks`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Tasks fetched:', tasksResponse.data.data.length, 'tasks found');

    // 5. Test GraphQL endpoint
    console.log('\n5. Testing GraphQL endpoint...');
    const graphqlResponse = await axios.post(`${BASE_URL}/graphql`, {
      query: `
        query {
          me {
            id
            name
            email
            taskStats {
              total
              todo
              inProgress
              done
            }
          }
        }
      `
    }, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ GraphQL query successful:', graphqlResponse.data.data.me.name);

    console.log('\n🎉 All tests passed! Your API is working correctly.');
    console.log('\n📊 Available endpoints:');
    console.log('- GraphQL Playground: http://localhost:4000/graphql');
    console.log('- REST API: http://localhost:4000/api/v1');
    console.log('- Legacy GraphQL: http://localhost:4000/graphql/code-first');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Run tests if axios is available
if (typeof require !== 'undefined') {
  try {
    require('axios');
    testAPI();
  } catch (e) {
    console.log('📝 To run API tests, install axios: npm install axios');
    console.log('Then run: node test-api.js');
  }
}
