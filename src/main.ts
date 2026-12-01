import { createApp } from 'vue'
import { IonicVue } from '@ionic/vue'
import { addIcons } from 'ionicons'
import {
  addOutline,
  arrowBackOutline,
  cameraOutline,
  checkmarkCircle,
  closeCircle,
  closeOutline,
  createOutline,
  heart,
  heartOutline,
  informationCircleOutline,
  lockClosedOutline,
  logOutOutline,
  mailOutline,
  notificationsOutline,
  personOutline,
  restaurantOutline,
  saveOutline,
  searchOutline,
  star,
  trashOutline
} from 'ionicons/icons'

import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'
import '@ionic/vue/css/padding.css'
import '@ionic/vue/css/text-alignment.css'
import '@ionic/vue/css/flex-utils.css'
import '@ionic/vue/css/display.css'

import './theme/variables.css'
import './style.css'

import App from './App.vue'
import router from './router'
import { restaurerFavoris } from './composables/useFavoris'
import { restaurerSandwiches } from './composables/useSandwiches'
import { restaurerSession } from './composables/useAuth'

addIcons({
  addOutline,
  arrowBackOutline,
  cameraOutline,
  checkmarkCircle,
  closeCircle,
  closeOutline,
  createOutline,
  heart,
  heartOutline,
  informationCircleOutline,
  lockClosedOutline,
  logOutOutline,
  mailOutline,
  notificationsOutline,
  personOutline,
  restaurantOutline,
  saveOutline,
  searchOutline,
  star,
  trashOutline
})

const app = createApp(App)
app.use(IonicVue)
app.use(router)

Promise.all([
  router.isReady(),
  restaurerSandwiches(),
  restaurerFavoris(),
  restaurerSession()
]).then(() => app.mount('#app')).catch((e) => {
  console.error('Échec du démarrage :', e)
})
