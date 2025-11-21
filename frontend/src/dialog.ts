import { Dialog, snackbar } from "mdui"
import config from "./config"
import { getTeacherLessonList } from "./page/dashboard"

export const html = /*html*/`
<mdui-dialog id="new-course-dialog">

    <div style="display: flex;gap: 0.5rem;align-items: center;margin-bottom: 1rem;">
        <mdui-icon name="add"></mdui-icon>
        <div style="font-size: 1.2rem;font-weight: bold;">新建课程</div>
    </div>

    <div style="display: flex;gap: 0.5rem;flex-direction: column;align-items: center;margin-bottom: 0.5rem;">
        <mdui-text-field id="new-course-name-field" label="课程名称" style="width: 100%;"></mdui-text-field>
        <mdui-text-field id="new-course-desc-field" label="课程描述" style="width: 100%;"></mdui-text-field>
        <div style="display: flex;gap: 0.5rem;align-items: center;">
            <mdui-text-field id="new-course-cover-field" label="封面图片(URL)" style="width: 100%;"></mdui-text-field>
            <mdui-button id="new-course-dialog-upload-btn">上传图片</mdui-button>
        </div>
    </div>

    <mdui-button id="new-course-dialog-confirm" full-width style="margin-bottom: 0.5rem;">确定</mdui-button>
    <mdui-button id="new-course-dialog-cancel" full-width variant="outlined">取消</mdui-button>

</mdui-dialog>

<mdui-dialog id="upload-dialog">
    <div style="display: flex;gap: 0.5rem;align-items: center;margin-bottom: 1rem;">
        <mdui-icon name="upload"></mdui-icon>
        <div style="font-size: 1.2rem;font-weight: bold;">上传文件</div>
    </div>
    <div id="upload-dialog-before" style="display: flex;flex-direction: column;gap: 1rem;">
        <form id="uploadForm" enctype="multipart/form-data" style="display: flex;flex-direction: column;gap: 1rem;">
            <mdui-card style="padding: 2rem;">
                <input type="file" name="file" id="fileInput">
            </mdui-card>
            <mdui-button type="submit">上传文件</mdui-button>
        </form>
        <mdui-button id="upload-dialog-cancel" variant="outlined" full-width>取消</mdui-button>
    </div>
    <div id="upload-dialog-after" style="display: none;flex-direction: column;gap: 1rem;">
        <div style="display: flex;gap: 1rem;align-items: center;">
            <mdui-text-field id="upload-dialog-url" label="URL" readonly></mdui-text-field>
            <mdui-button id="upload-dialog-copy-url">复制</mdui-button>
        </div>
        <div style="display: flex;gap: 1rem;align-items: center;">
            <mdui-text-field id="upload-dialog-markdown" label="markdown" readonly></mdui-text-field>
            <mdui-button id="upload-dialog-copy-markdown">复制</mdui-button>
        </div>
        <mdui-button id="upload-dialog-close" variant="outlined" full-width>关闭</mdui-button>
    </div>
</mdui-dialog>

<mdui-dialog id="new-notification-dialog" lessonId="">

    <div style="display: flex;gap: 0.5rem;align-items: center;margin-bottom: 1rem;">
        <mdui-icon name="add"></mdui-icon>
        <div style="font-size: 1.2rem;font-weight: bold;">发布通知</div>
    </div>

    <mdui-text-field id="new-notification-content" label="内容" style="width: 100%;" rows="3"></mdui-text-field>

    <mdui-button id="new-notification-confirm" full-width style="margin-bottom: 0.5rem;margin-top: 0.5rem;">确定</mdui-button>
    <mdui-button id="new-notification-cancel" full-width variant="outlined">取消</mdui-button>

</mdui-dialog>

`

export function init() {
    document.getElementById('uploadForm')!.addEventListener('submit', function (event) {
        event.preventDefault() // 阻止表单默认的提交行为

        const fileInput = document.getElementById('fileInput')! as HTMLInputElement

        const file = fileInput.files![0]

        if (file) {
            const formData = new FormData()
            formData.append('file', file)

            console.log(file)

            fetch(config.apiEndpoint + '/upload', {
                method: 'POST',
                body: formData
            })
                .then(response => response.json())
                .then(data => {
                    console.log(data);
                    (document.getElementById("upload-dialog-url") as HTMLInputElement).value = data.url;
                    (document.getElementById("upload-dialog-markdown") as HTMLInputElement).value = `![${file.name}](${data.url})`
                    document.getElementById("upload-dialog-before")!.style.display = "none"
                    document.getElementById("upload-dialog-after")!.style.display = "flex"
                    snackbar({ "message": "上传成功" })
                })
                .catch((error) => {
                    console.error(error)
                    snackbar({ "message": "上传失败" })
                })
        } else {
            snackbar({ "message": "请选择文件" })
        }
    })

    document.getElementById('upload-dialog-copy-url')!.addEventListener('click', function () {
        const urlInput = document.getElementById('upload-dialog-url')! as HTMLInputElement
        urlInput.select()
        document.execCommand('copy')
        snackbar({ "message": "复制成功" })
    })

    document.getElementById('upload-dialog-copy-markdown')!.addEventListener('click', function () {
        const markdownInput = document.getElementById('upload-dialog-markdown')! as HTMLInputElement
        markdownInput.select()
        document.execCommand('copy')
        snackbar({ "message": "复制成功" })
    })

    document.getElementById('upload-dialog-close')!.addEventListener('click', function () {
        (document.getElementById("upload-dialog") as Dialog).open = false
        setTimeout(() => {
            document.getElementById("upload-dialog-before")!.style.display = "flex"
            document.getElementById("upload-dialog-after")!.style.display = "none"
            const fileInput = document.getElementById('fileInput')! as HTMLInputElement
            fileInput.value = ''
        }, 500)
    })

    document.getElementById('upload-dialog-cancel')!.addEventListener('click', function () {
        (document.getElementById("upload-dialog") as Dialog).open = false
        const fileInput = document.getElementById('fileInput')! as HTMLInputElement
        fileInput.value = ''
    })

    document.getElementById('new-course-dialog-upload-btn')!.addEventListener('click', function () {
        openUploadDialog()
    })

    const nameInput = document.getElementById('new-course-name-field')! as HTMLInputElement
    const descInput = document.getElementById('new-course-desc-field')! as HTMLInputElement
    const coverInput = document.getElementById('new-course-cover-field')! as HTMLInputElement
    document.getElementById('new-course-dialog-confirm')!.addEventListener('click', function () {

        const name = nameInput.value.trim()
        const description = descInput.value.trim()
        const cover = coverInput.value.trim()

        if (name === '') {
            snackbar({ "message": "课程名称不能为空" })
            return
        }

        if (description === '') {
            snackbar({ "message": "课程描述不能为空" })
            return
        }

        const _ = {
            name,
            description,
            cover,
            token: localStorage.getItem('token') || ''
        }

        fetch(config.apiEndpoint + '/lessons', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(_)
        })
            .then(response => response.json())
            .then(data => {
                console.log(data)
                if (data.success) {
                    snackbar({ "message": "新建课程成功" })
                    getTeacherLessonList()
                    setTimeout(() => {
                        nameInput.value = ''
                        descInput.value = ''
                        coverInput.value = ''
                    }, 500);
                    (document.getElementById("new-course-dialog") as Dialog).open = false
                } else {
                    snackbar({ "message": "新建课程失败" })
                }
            })
            .catch((error) => {
                console.error(error)
                snackbar({ "message": "新建课程失败" })
            })
    })

    document.getElementById('new-course-dialog-cancel')!.addEventListener('click', function () {
        (document.getElementById("new-course-dialog") as Dialog).open = false
        setTimeout(() => {
            nameInput.value = ''
            descInput.value = ''
            coverInput.value = ''
        }, 500)
    })

    document.getElementById('new-notification-confirm')!.addEventListener('click', function () {

        const content = (document.getElementById("new-notification-content") as HTMLInputElement).value.trim()

        if (content === '') {
            snackbar({ "message": "通知内容不能为空" })
            return
        }

        const lessonId = Number((document.getElementById("new-notification-dialog") as Dialog).getAttribute('lessonId'))

        const _ = {
            content,
            lessonId,
            token: localStorage.getItem('token') || ''
        }

        fetch(config.apiEndpoint + '/notifications/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(_)
        })
            .then(response => response.json())
            .then(data => {
                console.log(data)
                if (data.success) {
                    snackbar({ "message": "发布通知成功" });
                    (document.getElementById("new-notification-dialog") as Dialog).open = false
                } else {
                    snackbar({ "message": "发布通知失败" })
                }
            })
            .catch((error) => {
                console.error(error)
                snackbar({ "message": "发布通知失败" })
            })
    })

    document.getElementById('new-notification-cancel')!.addEventListener('click', function () {
        (document.getElementById("new-notification-dialog") as Dialog).open = false;
        (document.getElementById("new-notification-content") as HTMLInputElement).value = ''
    })


}

export function openUploadDialog() {
    (document.getElementById("upload-dialog") as Dialog).open = true
}

export function openNewCourseDialog() {
    (document.getElementById("new-course-dialog") as Dialog).open = true
}

export function openNewNotificationDialog(id: number) {
    (document.getElementById("new-notification-dialog") as Dialog).setAttribute('lessonId', String(id));
    (document.getElementById("new-notification-dialog") as Dialog).open = true
}