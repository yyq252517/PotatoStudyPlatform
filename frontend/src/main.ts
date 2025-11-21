import * as topbar from "./topbar"
import * as dialog from "./dialog"

import * as pageIndex from "./page/index"
import * as pageDashboard from "./page/dashboard"
import * as pageLogin from "./page/login"
import * as pageRegister from "./page/register"
import * as page404 from "./page/404"
import * as pageLesson from "./page/lesson"
import * as pageHomework from "./page/homework"
import * as pageHomeworkNew from "./page/homework-new"

import 'mdui/mdui.css'
import 'mdui'

import { setTheme } from 'mdui'
import { Theme } from 'mdui/internal/theme'

import './style.css'
import config from "./config"
import { sha256 } from "./utils"


// 

// 深色模式初始化
const isDark = (localStorage.getItem("theme") || "light") as Theme
setTheme(isDark)
if (isDark === "dark") {
  document.documentElement.classList.add("mdui-theme-dark")
}

// 返回键监听
window.addEventListener('popstate', () => {
  document.location.reload()
})

document.querySelector<HTMLDivElement>("#top-bar")!.outerHTML = topbar.html
topbar.init()

document.querySelector<HTMLDivElement>("#dialog")!.outerHTML = dialog.html
dialog.init()

const elementApp = document.querySelector<HTMLDivElement>('#app')!

const location = window.location.hash.slice(1)



function checkToken() {
  const _ = { token: localStorage.getItem('token') }
  fetch(config.apiEndpoint + '/users/check-token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(_)
  }).then(res => res.json()).then(data => {
    if (data.success) {
      console.log("Token valid")
      document.getElementById("btn-login")!.style.display = "none"
      document.getElementById("btn-dashboard")!.style.display = "block"
    } else {
      console.log("Token invalid")
      document.getElementById("btn-logout")!.style.display = "none"
      // debugAutoLoginTeacher().then(() => {
      debugAutoLoginStudent().then(() => {
        setTimeout(() => {
          checkToken()
        }, 5000)
      })
    }
  })
}
checkToken()

async function debugAutoLoginTeacher() {
  const hashedPassword = await sha256("Aa111111")
  const _ = {
    username: "teacherFoo",
    hashedPassword
  }
  fetch(config.apiEndpoint + '/users/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(_)
  }).then(res => res.json()).then(data => {
    if (data.success) {
      localStorage.setItem('token', data.token)
    } else {
      console.log("Debug auto login failed")
    }
  })
}

async function debugAutoLoginStudent() {
  const hashedPassword = await sha256("Bb111111")
  const _ = {
    username: "studentBar",
    hashedPassword
  }
  fetch(config.apiEndpoint + '/users/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(_)
  }).then(res => res.json()).then(data => {
    if (data.success) {
      localStorage.setItem('token', data.token)
    } else {
      console.log("Debug auto login failed")
    }
  })
}


if (location === "") {
  elementApp.outerHTML = pageIndex.html
  pageIndex.init()
} else if (location === "/dashboard") {
  elementApp.outerHTML = pageDashboard.html
  pageDashboard.init()
} else if (location === "/login") {
  elementApp.outerHTML = pageLogin.html
  pageLogin.init()
} else if (location === "/register") {
  elementApp.outerHTML = pageRegister.html
  pageRegister.init()
} else if (location.match(/^\/lesson\/\d+$/)) {
  const lessonId = location.match(/^\/lesson\/\d+$/)![0].split('/')[2]
  elementApp.outerHTML = pageLesson.html
  pageLesson.init(Number(lessonId))
} else if (location.match(/^\/homework\/\d+$/)) {
  const homeworkId = location.match(/^\/homework\/\d+$/)![0].split('/')[2]
  elementApp.outerHTML = pageHomework.html
  pageHomework.init(homeworkId)
} else if (location.match(/^\/homework-new\/\d+$/)) {
  const homeworkId = location.match(/^\/homework-new\/\d+$/)![0].split('/')[2]
  elementApp.outerHTML = pageHomeworkNew.html
  pageHomeworkNew.init(homeworkId)
} else {
  elementApp.outerHTML = page404.html
}