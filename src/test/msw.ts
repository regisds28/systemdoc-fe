import { HttpResponse, delay, http } from 'msw'
import { setupServer } from 'msw/node'

export { HttpResponse, delay, http }

export const server = setupServer()
