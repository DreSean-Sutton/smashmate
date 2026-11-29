// jsdom doesn't provide TextEncoder/TextDecoder, which react-router v7 needs at import time.
import { TextEncoder, TextDecoder } from 'util';

Object.assign(global, { TextEncoder, TextDecoder });
