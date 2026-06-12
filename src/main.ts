import { createApp } from 'vue'

import App from './app/App.vue'
import { createAppRouter } from './router'
import { createAppPinia } from './stores'
import './styles/global.css'

const app = createApp(App)

app.use(createAppPinia())
app.use(createAppRouter())

app.mount('#app')
