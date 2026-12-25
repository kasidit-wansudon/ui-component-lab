import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { createApp } from 'vue'
import '../shared/public/style.css'
import ReactSide from './ReactSide'
import VueSide from './VueSide.vue'

createRoot(document.querySelector('#react')!).render(createElement(ReactSide))
createApp(VueSide).mount('#vue')
