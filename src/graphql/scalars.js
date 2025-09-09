const { GraphQLScalarType, Kind } = require('graphql');
const GraphQLJSON = require('graphql-type-json').GraphQLJSON;

const DateScalar = new GraphQLScalarType({
  name: 'Date',
  description: 'Date custom scalar type',
  serialize(value) {
    if (value instanceof Date) {
      return value.toISOString();
    }
    if (typeof value === 'string') {
      return new Date(value).toISOString();
    }
    throw new Error('Value is not an instance of Date: ' + value);
  },
  parseValue(value) {
    if (typeof value === 'string') {
      return new Date(value);
    }
    throw new Error('Value is not a valid date string: ' + value);
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING) {
      return new Date(ast.value);
    }
    throw new Error('Can only parse string values to Date');
  },
});

const scalars = {
  Date: DateScalar,
  JSON: GraphQLJSON,
};

module.exports = { scalars };
