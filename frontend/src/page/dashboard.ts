import { snackbar } from "mdui"
import { sha256 } from "../utils"
import config from "../config"
import { openNewCourseDialog } from "../dialog"

export const html = /* html */`
<div style="display: flex;">
  <mdui-list style="width: 15rem;position: fixed;height: 100%;">
    <mdui-list-item active id="tab-1-btn">我的课程
      <mdui-icon slot="icon" name="class"></mdui-icon>
    </mdui-list-item>
    <mdui-list-item id="tab-2-btn">课程广场
      <mdui-icon slot="icon" name="hub"></mdui-icon>
    </mdui-list-item>
    <mdui-list-item id="tab-6-btn" style="display: none;">我的课程
      <mdui-icon slot="icon" name="hub"></mdui-icon>
    </mdui-list-item>
    <mdui-list-item id="tab-3-btn">消息
      <mdui-icon slot="icon" name="question_answer"></mdui-icon>
    </mdui-list-item>
    <mdui-list-item id="tab-4-btn">作业
      <mdui-icon slot="icon" name="edit"></mdui-icon>
    </mdui-list-item>
    <div style="position: fixed;bottom: 0.5rem;width: 15rem;">
      <hr style="opacity: 0.25;">
      <mdui-list-item id="tab-5-btn">账户设置
        <mdui-icon slot="icon" name="settings"></mdui-icon>
      </mdui-list-item>
    </div>
  </mdui-list>

  <div id="tab-1" style="margin-left: 15rem;flex-grow: 1;">
    <mdui-text-field id="tab-1-search" style="margin: 1rem;margin-bottom: -1rem;width: calc(100% - 2rem);" icon="search"
      label="搜索"></mdui-text-field>
    <div class="grid-container" id="tab-1-content">

    </div>

  </div>

  <div id="tab-2" hidden style="margin-left: 15rem;flex-grow: 1;">
    <mdui-text-field id="tab-2-search" style="margin: 1rem;margin-bottom: -1rem;width: calc(100% - 2rem);" icon="search"
      label="搜索"></mdui-text-field>
    <div class="grid-container" id="tab-2-content">
    </div>

  </div>

  <div id="tab-3" hidden style="margin-left: 15rem;flex-grow: 1;">

    <div style="padding: 1rem;display: flex;flex-direction: column;gap: 1rem;" id="message-list">

    </div>

  </div>

  <div id="tab-4" hidden style="margin-left: 15rem;flex-grow: 1;">

    <div id="homework-list" style="padding: 1rem;display: flex;flex-direction: column;gap: 1rem;">

    </div>

  </div>

  <div id="tab-5" hidden style="margin-left: 15rem;flex-grow: 1;">
    <div style="padding: 1rem;display: flex;flex-direction: column;gap: 1rem;">
      <mdui-card style="width: 100%;padding: 2rem;">
        <div style="font-size: large;font-weight: bold;margin-bottom: 1rem;">
          个人信息
        </div>
        <div style="margin-bottom: 1rem;">
          <div>用户 ID：<span id="info-id"></span></div>
          <div>用户名：<span id="info-username"></span></div>
          <div>用户组：<span id="info-group"></span></div>
        </div>
      </mdui-card>
    </div>
    <div style="padding: 1rem;display: flex;flex-direction: column;gap: 1rem;">
      <mdui-card style="width: 100%;padding: 2rem;">
        <div style="font-size: large;font-weight: bold;margin-bottom: 1rem;">
          修改密码
        </div>
        <mdui-text-field icon="password" required id="input-old-password" label="原密码" type="password" toggle-password></mdui-text-field>
        <mdui-text-field style="margin-top: 1rem;" icon="lock" required id="input-new-password" label="新密码" type="password"
          toggle-password></mdui-text-field>
        <mdui-text-field style="margin-top: 1rem;margin-bottom: 0.5rem;" icon="lock" required id="input-confirm-password"
          label="确认密码" type="password" toggle-password></mdui-text-field>
        <mdui-button id="change-password-button" style="margin-top: 1rem;" full-width>修改</mdui-button>
      </mdui-card>
    </div>
  </div>

  <div id="tab-6" hidden style="margin-left: 15rem;flex-grow: 1;">
    <div style="display: flex;gap: 1rem;align-items: center;margin-bottom: -1rem;padding: 1rem;">
      <mdui-text-field id="tab-6-search" icon="search"
      label="搜索"></mdui-text-field>
      <mdui-button full-width id="create-course-btn">创建课程</mdui-button>
    </div>
    <div class="grid-container" id="tab-6-content">

    </div>

  </div>

  <style>
    .grid-container {
      display: grid;
      padding: 2rem;
      gap: 1rem;
      grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr));
    }

  </style>

</div>
`

let userType: "teacher" | "student" = "student"

export function init() {

  const tabs = [1, 2, 3, 4, 5, 6].map(tabId => ({
    tab: document.getElementById(`tab-${tabId}`)!,
    btn: document.getElementById(`tab-${tabId}-btn`)!
  }))

  tabs.forEach(({ btn }, index) => {
    btn.addEventListener('click', () => {
      switchTab(index + 1)
    })
  })

  function switchTab(tab: number) {
    tabs.forEach(({ tab, btn }) => {
      tab.setAttribute("hidden", "true")
      btn.removeAttribute("active")
    })

    const selectedTab = tabs[tab - 1]
    if (selectedTab) {
      selectedTab.tab.removeAttribute("hidden")
      selectedTab.btn.setAttribute("active", "true")
    } else {
      console.error(`Invalid tab number: ${tab}`)
    }
  }

  document.getElementById('change-password-button')!.addEventListener('click', async () => {
    const oldPassword = document.querySelector<HTMLInputElement>('#input-old-password')!.value
    const newPassword = document.querySelector<HTMLInputElement>('#input-new-password')!.value
    const confirmPassword = document.querySelector<HTMLInputElement>('#input-confirm-password')!.value

    if (newPassword !== confirmPassword) {
      snackbar({ "message": "两次输入的密码不一致，请检查" })
      return
    }
    if (!testPasswordStrength(newPassword)) {
      snackbar({ "message": "密码必须包含至少 8 位，包括大写字母、小写字母和数字" })
      return
    }
    const hashedNewPassword = await sha256(newPassword)
    const hashedOldPassword = await sha256(oldPassword)

    const _ = {
      token: localStorage.getItem('token'),
      hashedOldPassword,
      hashedNewPassword
    }
    console.log("change password", _)
    fetch(config.apiEndpoint + '/users/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(_)
    }).then(res => res.json()).then(data => {
      if (data.success) {
        snackbar({ "message": "修改密码成功！即将跳转至登录界面..." })
        setTimeout(() => {
          localStorage.removeItem('token')
          window.location.href = '/#/login'
        }, 1000)
      } else {
        snackbar({ "message": "修改密码失败：" + data.message })
      }
    })

    function testPasswordStrength(password: string) {
      return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{8,}$/.test(password)
    }

  })

  document.getElementById('create-course-btn')!.addEventListener('click', () => {
    openNewCourseDialog()
  })

  function getUserInfo() {
    const _ = { token: localStorage.getItem('token') }
    fetch(config.apiEndpoint + '/users/info', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(_)
    }).then(res => res.json()).then(data => {
      if (data.success) {
        document.getElementById('info-id')!.textContent = data.user.id
        document.getElementById('info-username')!.textContent = data.user.name
        document.getElementById('info-group')!.textContent = data.user.type
        if (data.user.type === 'teacher') {
          userType = "teacher"
          document.getElementById('tab-1-btn')!.style.display = 'none'
          document.getElementById('tab-2-btn')!.style.display = 'none'
          document.getElementById('tab-6-btn')!.style.display = 'block'
          switchTab(6)
          getTeacherLessonList()
        } else {
          userType = "student"
          getStudentLessonList()
        }
      } else {
        snackbar({ "message": "获取用户信息失败：" + data.message })
      }
    })
  }
  getUserInfo()

  getAllLessonList()
  getHomeworkList()
  getMessageList()

  document.getElementById("tab-6-search")!.addEventListener("input", (event: any) => {
    const value = event.target.value.trim().toLowerCase()
    const content = document.getElementById("tab-6-content")!
    const cards = content.querySelectorAll(".grid-item")
    cards.forEach((card: any) => {
      const name = card.innerHTML.toLowerCase()
      if (name.includes(value)) {
        card.style.display = "block"
      } else {
        card.style.display = "none"
      }
    })
  })

  document.getElementById("tab-1-search")!.addEventListener("input", (event: any) => {
    const value = event.target.value.trim().toLowerCase()
    const content = document.getElementById("tab-1-content")!
    const cards = content.querySelectorAll(".grid-item")
    cards.forEach((card: any) => {
      const name = card.innerHTML.toLowerCase()
      if (name.includes(value)) {
        card.style.display = "block"
      } else {
        card.style.display = "none"
      }
    })
  })

  document.getElementById("tab-2-search")!.addEventListener("input", (event: any) => {
    const value = event.target.value.trim().toLowerCase()
    const content = document.getElementById("tab-2-content")!
    const cards = content.querySelectorAll(".grid-item")
    cards.forEach((card: any) => {
      const name = card.innerHTML.toLowerCase()
      if (name.includes(value)) {
        card.style.display = "block"
      } else {
        card.style.display = "none"
      }
    })
  })


  console.log('dashboard init')
}


export function getTeacherLessonList() {
  const _ = { token: localStorage.getItem('token') }
  fetch(config.apiEndpoint + '/lessons/teacher-my-list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(_)
  }).then(res => res.json()).then(data => {
    if (data.success) {
      console.log("teacher-my-list", data.lessons)
      let _: string = ""
      data.lessons.forEach((lesson: any) => {
        _ += /*html*/`
    <mdui-card class="grid-item teacher-lesson-card" lessonId="${lesson.id}" clickable style="height: 15rem;width: auto;">
      <img src="${lesson.cover}" style="object-fit: cover;height: 55%;width: 100%;">
      <div style="display: flex;flex-direction: column;padding: 1rem;gap: 0.5rem;">
        <div style="font-weight: bold;font-size: large;margin-top: -0.5rem;">
          ${lesson.name}
        </div>
        <div style="opacity: 0.75;font-size: small;overflow: hidden;">
          ${lesson.description}
        </div>
        <div style="opacity: 0.5;font-size: small;">
          讲师：${lesson.teacherName}
        </div>
      </div>
    </mdui-card>
`
        document.getElementById("tab-6-content")!.innerHTML = _

        document.querySelectorAll(".teacher-lesson-card").forEach((card: any) => {
          card.addEventListener("click", () => {
            const id = card.getAttribute("lessonId")!
            location.href = `/#/lesson/${id}`
          })
        })
      })
    } else {
      snackbar({ "message": "获取课程列表失败：" + data.message })
    }
  })
}

export function getStudentLessonList() {
  const _ = { token: localStorage.getItem('token') }
  fetch(config.apiEndpoint + '/lessons/student-my-list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(_)
  }).then(res => res.json()).then(data => {
    if (data.success) {
      console.log("student-my-list", data.lessons)
      let _: string = ""
      data.lessons.forEach((lesson: any) => {
        _ += /*html*/`
    <mdui-card class="grid-item student-lesson-card" lessonId="${lesson.id}" clickable style="height: 15rem;width: auto;">
      <img src="${lesson.cover}" style="object-fit: cover;height: 55%;width: 100%;">
      <div style="display: flex;flex-direction: column;padding: 1rem;gap: 0.5rem;">
        <div style="font-weight: bold;font-size: large;margin-top: -0.5rem;">
          ${lesson.name}
        </div>
        <div style="opacity: 0.75;font-size: small;overflow: hidden;">
          ${lesson.description}
        </div>
        <div style="opacity: 0.5;font-size: small;">
          讲师：${lesson.teacherName}
        </div>
      </div>
    </mdui-card>
`
        document.getElementById("tab-1-content")!.innerHTML = _

        document.querySelectorAll(".student-lesson-card").forEach((card: any) => {
          card.addEventListener("click", () => {
            const id = Number(card.getAttribute("lessonId")!)
            location.href = `/#/lesson/${id}`
          })
        })
      })
    } else {
      snackbar({ "message": "获取课程列表失败：" + data.message })
    }
  })
}

export function getAllLessonList() {
  const _ = { token: localStorage.getItem('token') }
  fetch(config.apiEndpoint + '/lessons/all-list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(_)
  }).then(res => res.json()).then(data => {
    if (data.success) {
      console.log("all-list", data.lessons)
      let _: string = ""
      data.lessons.forEach((lesson: any) => {
        _ += /*html*/`
    <mdui-card class="grid-item"  style="height: 25rem;width: auto;">
      <img src="${lesson.cover}" style="object-fit: cover;height: 55%;width: 100%;">
      <div style="display: flex;flex-direction: column;padding: 1rem;gap: 0.5rem;">
        <div style="font-weight: bold;font-size: large;margin-top: -0.5rem;">
          ${lesson.name}
        </div>
        <div style="opacity: 0.75;font-size: small;overflow: hidden;">
          ${lesson.description}
        </div>
        <div style="opacity: 0.5;font-size: small;">
          讲师：${lesson.teacherName}
        </div>
        <mdui-button full-width style="margin-top: 1rem;" lessonId="${lesson.id}" class="join-lesson-btn">加入课程</mdui-button>
      </div>
    </mdui-card>
`
        document.getElementById("tab-2-content")!.innerHTML = _
      })
      document.querySelectorAll(".join-lesson-btn").forEach((btn: any) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.getAttribute("lessonId")!)
          joinLesson(id)
        })
      })
    } else {
      snackbar({ "message": "获取课程列表失败：" + data.message })
    }
  })
}

function joinLesson(id: number) {
  const _ = { token: localStorage.getItem('token'), id: id }
  fetch(config.apiEndpoint + '/lessons/join', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(_)
  }).then(res => res.json()).then(data => {
    if (data.success) {
      snackbar({ "message": "加入课程成功！" })
      setTimeout(() => {
        getStudentLessonList()
      }, 1000)
    } else {
      snackbar({ "message": "加入课程失败：" + data.message })
    }
  })
}


function getHomeworkList() {
  const _ = { token: localStorage.getItem('token') }
  fetch(config.apiEndpoint + '/homeworks/my-list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(_)
  }).then(res => res.json()).then(data => {
    if (data.success) {
      console.log("homework-list", data.homeworkList)
      let _: string = ""
      data.homeworkList.forEach((homework: any) => {
        _ += /*html*/`
      <mdui-card ${userType === "student" ? "clickable" : ""} class="homework-card" homeworkId="${homework.id}" style="height: auto;width: 100%;padding: 1rem;">
        <div style="font-weight: bold;font-size: large;">
          ${homework.teacherName}
        </div>
        <div style="margin-top: 0.5rem; opacity: 0.5;">
          作业：${homework.lessonName}
        </div>

        <div style="margin-top: 0.5rem; opacity: 0.25;">
        ${(new Date(homework.time)).toLocaleString()}
        </div>
      </mdui-card>
        `
      })
      document.getElementById("homework-list")!.innerHTML = _
      if(userType === "student"){
        document.querySelectorAll(".homework-card").forEach((card: any) => {
          card.addEventListener("click", () => {
            location.href = `/#/homework/${card.getAttribute("homeworkId")}`
          })
        })
      }
    } else {
      snackbar({ "message": "获取作业列表失败：" + data.message })
    }
  })
}

function getMessageList() {
  const _ = { token: localStorage.getItem('token') }
  fetch(config.apiEndpoint + '/notifications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(_)
  }).then(res => res.json()).then(data => {
    if (data.success) {
      console.log("notification-list", data.notifications)
      let _: string = ""
      data.notifications.forEach((notification: any) => {
        _ += /*html*/`
      <mdui-card style="height: auto;width: 100%;padding: 1rem;">
        <div style="font-weight: bold;font-size: large;">
          ${notification.teacherName} @ ${notification.lessonName}
        </div>
        <div style="margin-top: 0.5rem; opacity: 0.5;">
          ${notification.content}
        </div>

        <div style="margin-top: 0.5rem; opacity: 0.25;">
          ${(new Date(notification.time)).toLocaleString()}
        </div>
      </mdui-card>
      `
      })
      document.getElementById("message-list")!.innerHTML = _
    } else {
      snackbar({ "message": "获取消息列表失败：" + data.message })
    }
  })
}