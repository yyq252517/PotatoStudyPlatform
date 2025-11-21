import { snackbar } from "mdui"
import config from "../config"
import { marked } from "marked"
import { openNewNotificationDialog, openUploadDialog } from "../dialog"

export const html = /* html */`
<div style="display: flex;">
  <mdui-list style="width: 15rem;position: fixed;height: 100%;">
    <div id="list">
    </div>
    <div style="position: fixed;bottom: 0.5rem;width: 15rem;">
      <hr style="opacity: 0.25;">
      <mdui-list-item id="tab-info-btn">课程信息
        <mdui-icon slot="icon" name="hub"></mdui-icon>
      </mdui-list-item>
    </div>
  </mdui-list>

  <div id="content" style="flex-grow: 1;margin-left: 15rem;padding: 2rem;max-width: calc(100% - 15rem);">
  </div>

  <div id="tab-info" hidden style="margin-left: 15rem;flex-grow: 1;height: 90vh;max-width: calc(100% - 15rem);">
    <div style="padding: 1rem;display: flex;flex-direction: column;gap: 1rem;">
      <mdui-card style="width: 100%;padding: 2rem;">
        <div style="font-size: large;font-weight: bold;margin-bottom: 1rem;">
          课程信息
        </div>
        <div style="margin-bottom: 1rem;">
          <div>课程 ID：<span id="info-id"></span></div>
          <div>课程名称：<span id="info-name"></span></div>
          <div>课程简介：<span id="info-description"></span></div>
          <img id="info-image" style="margin-top: 1rem;width: 50rem;">
        </div>
      </mdui-card>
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

export function init(id: number) {

  let isTeacher = false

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
        if (data.user.type === 'teacher') {
          isTeacher = true
        } else {
          isTeacher = false
        }
        updateContent()
      } else {
        snackbar({ "message": "获取用户信息失败：" + data.message })
      }
    })
  }
  getUserInfo()


  function updateContent() {
    const _ = { id }
    fetch(config.apiEndpoint + '/lessons/content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(_)
    }).then(res => res.json()).then(data => {
      const { lesson, success } = data
      if (success) {
        const listElement = document.getElementById('list')!
        const contentElement = document.getElementById('content')!

        let _list = ""
        let _content = ""

        lesson.chapters.forEach((chapter: any, index: number) => {
          _list +=/*html*/`
            <mdui-list-item id="tab-${index + 1}-btn">
              <div style="display: flex;align-items: center;">
                <div>${index + 1} ${chapter.name}</div>
                <mdui-icon name="delete" class="delete-chapter" chapterId="${chapter.id}" style="margin-left: auto;${isTeacher ? "" : "display: none;"}"></mdui-icon>
              </div>
            </mdui-list-item>
          `
        })



        if (isTeacher) {
          lesson.chapters.forEach((chapter: any, index: number) => {
            _content +=/*html*/`
            <div id="tab-${index + 1}" hidden>
              <mdui-text-field class="name" label="章节名称" style="width: 100%;margin-bottom: 1rem;" value="${chapter.name}"></mdui-text-field>
              <mdui-text-field class="content" label="章节内容 (Markdown)" style="width: 100%;" rows="30" value="${chapter.content}"></mdui-text-field>
              <mdui-button class="save" style="margin-top: 1rem;" chapterId="${chapter.id}" >保存</mdui-button>
              <mdui-button class="upload" style="margin-top: 1rem;" variant="outlined" >上传资源</mdui-button>
            </div>
            `
          })
        } else {
          lesson.chapters.forEach((chapter: any, index: number) => {
            _content +=/*html*/`
            <div id="tab-${index + 1}" hidden>
              ${marked(chapter.content)}
            </div>
            `
          })
        }

        if (isTeacher) {
          _list +=/*html*/`
            <mdui-list-item id="add-chapter-btn" ><mdui-icon slot="icon" name="add"></mdui-icon>添加章节</mdui-list-item>
            <hr style="opacity: 0.25;">
            <mdui-list-item id="add-homework-btn"><mdui-icon slot="icon" name="class"></mdui-icon>布置作业</mdui-list-item>
            <mdui-list-item id="add-notification-btn"><mdui-icon slot="icon" name="notifications"></mdui-icon>发布通知</mdui-list-item>
          `
        }
        listElement.innerHTML = _list
        contentElement.innerHTML = _content

        let images = document.querySelectorAll("img")

        images.forEach((image: any) => {
          if(image.src.endsWith("mp4")) {
            let newElement = document.createElement("video")
            newElement.setAttribute("controls", "controls")
            newElement.setAttribute("style", "width: 100%;")
            newElement.innerHTML = `<source src="${image.src}" type="video/mp4">`
            image.parentNode.replaceChild(newElement, image)
          }

          if(image.src.endsWith("pdf")) {
            let newElement = document.createElement("iframe")
            newElement.setAttribute("style", "width: 100%;height: auto;")
            newElement.src = image.src
            image.parentNode.replaceChild(newElement, image)
          }
        })

        document.getElementById("info-id")!.innerHTML = lesson.id
        document.getElementById("info-name")!.innerHTML = lesson.name
        document.getElementById("info-description")!.innerHTML = lesson.description;
        (document.getElementById("info-image") as HTMLImageElement).src = lesson.cover

        document.querySelectorAll(".save").forEach((element: any) => {
          element.addEventListener('click', () => {
            const chapterId = Number(element.getAttribute("chapterId"))
            const name = element.parentNode.querySelector(".name")!.value
            const content = element.parentNode.querySelector(".content")!.value
            const _ = { token: localStorage.getItem('token'), id: chapterId, name, content }
            fetch(config.apiEndpoint + '/lessons/update-chapter', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(_)
            }).then(res => res.json()).then(data => {
              setTimeout(() => {
                snackbar({ "message": "保存成功" })
                updateContent()
              }, 100)
              console.log(data)
            })
          })
        })

        document.querySelectorAll(".upload").forEach((element: any) => {
          element.addEventListener('click', () => { openUploadDialog() })
        })

        document.querySelectorAll(".delete-chapter").forEach((element: any) => {
          element.addEventListener('click', () => {
            const _ = { token: localStorage.getItem('token'), id: Number(element.getAttribute("chapterId")) }
            fetch(config.apiEndpoint + '/lessons/delete-chapter', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(_)
            }).then(res => res.json()).then(data => {
              setTimeout(() => {
                snackbar({ "message": "删除章节成功" })
                updateContent()
              }, 100)
              console.log(data)
            })
          })
        })

        const array: any[] = Array.from({ length: lesson.chapters.length }, (_, i) => i + 1)
        array.push("info")
        const tabs = array.map(tabId => ({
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

          if (selectedTab.btn.id === "tab-info-btn") {
            document.getElementById("content")!.setAttribute("hidden", "true")
          } else {
            document.getElementById("content")!.removeAttribute("hidden")
          }
        }

        document.getElementById("add-chapter-btn")!.addEventListener('click', () => {
          const _ = { id, token: localStorage.getItem('token') }
          fetch(config.apiEndpoint + '/lessons/add-chapter', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(_)
          }).then(res => res.json()).then(data => {
            setTimeout(() => {
              updateContent()
            }, 100)
            console.log(data)
          })
        })

        document.getElementById("add-homework-btn")!.addEventListener('click', () => {
          location.href = "/#/homework-new/" + id
        })

        document.getElementById("add-notification-btn")!.addEventListener('click', () => {
          openNewNotificationDialog(id)
        })

      } else {
        snackbar({ "message": "获取课件内容失败：" + data.message })
      }
    })

  }
}

