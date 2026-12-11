import '@testing-library/jest-dom';

const { TextDecoder, TextEncoder } = require('util');
const { ReadableStream, TransformStream, WritableStream } = require('stream/web');

if (typeof global.TextEncoder === 'undefined') global.TextEncoder = TextEncoder;
if (typeof global.TextDecoder === 'undefined') global.TextDecoder = TextDecoder;
if (typeof global.ReadableStream === 'undefined') global.ReadableStream = ReadableStream;
if (typeof global.TransformStream === 'undefined') global.TransformStream = TransformStream;
if (typeof global.WritableStream === 'undefined') global.WritableStream = WritableStream;

const { server } = require('./mocks/server');
const { reiniciarDatos } = require('./mocks/datos');
const { cliente } = require('./apollo/cliente');

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

afterEach(async () => {
  server.resetHandlers();
  reiniciarDatos();
  localStorage.clear();
  await cliente.clearStore();
});

afterAll(() => server.close());
