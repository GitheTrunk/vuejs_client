# todo

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur) + [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin).

## Customize configuration

See [Vite Configuration Reference](https://vitejs.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

## Backend practice setup

Set the backend base URL in a `.env` file:

```sh
VITE_API_URL=/api
```

With this value, Vite proxies API calls from `http://localhost:5173/api/*` to `http://localhost:3100/*` in development, which avoids browser CORS errors.

If you prefer direct backend calls, set:

```sh
VITE_API_URL=http://localhost:3100
```

Then enable CORS in NestJS.

The frontend now calls these REST endpoints:

- `GET /tasks`
- `POST /tasks`
- `PATCH /tasks/:id/done`
- `PATCH /tasks/:id/pending`
- `DELETE /tasks/:id`
