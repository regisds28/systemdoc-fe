import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { Quasar, Notify, Dialog } from 'quasar'

import App from './App.vue'
import router from './router'

import 'quasar/dist/quasar.css'
import '@quasar/extras/material-icons/material-icons.css'
import './assets/main.css'

const app = createApp(App)
const pinia = createPinia()

app.use(Quasar, {
  plugins: { Notify, Dialog },
  config: {
    brand: {
      primary: '#13293d',
      secondary: '#1b998b',
      accent: '#ffb703',
      dark: '#10212f',
      positive: '#2a9d8f',
      negative: '#d1495b',
      info: '#5c7aff',
      warning: '#f4a261',
    },
  },
})
app.use(pinia)
app.use(router)

app.mount('#app')
