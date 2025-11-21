import { Dialog, snackbar } from "mdui"
import config from "../config"

import OpenAI from "openai"

export const html = /*html*/`
<div style="width: 100%;display: flex;flex-direction: column;gap: 1rem;">


    <div id="homework" style="display: flex;flex-direction: column;gap: 1rem;"></div>

    <mdui-button id="new-question-btn" full-width style="margin: 0 2rem;" variant="outlined">添加题目</mdui-button>
    <mdui-button id="publish-btn" full-width style="margin: 0 2rem;">发布</mdui-button>

    <mdui-dialog id="new-question-dialog">

        <div style="display: flex;gap: 0.5rem;align-items: center;margin-bottom: 1rem;">
            <mdui-icon name="add"></mdui-icon>
            <div style="font-size: 1.2rem;font-weight: bold;">添加题目</div>
        </div>

        <mdui-text-field id="question-input" label="题干" rows="3"></mdui-text-field>

        <mdui-radio-group id="type-select" value="select">
            <mdui-radio value="select">选择题</mdui-radio>
            <mdui-radio value="free">填空题</mdui-radio>
        </mdui-radio-group>

        <div id="options" style="display: flex;flex-direction: column;gap: 0.5rem;align-items: center;margin-top: 0.5rem;">
            <mdui-text-field id="option-1" label="选项 A"></mdui-text-field>
            <mdui-text-field id="option-2" label="选项 B"></mdui-text-field>
            <mdui-text-field id="option-3" label="选项 C（可选）"></mdui-text-field>
            <mdui-text-field id="option-4" label="选项 D（可选）"></mdui-text-field>
            <mdui-text-field id="option-5" label="选项 E（可选）"></mdui-text-field>
            <mdui-text-field id="option-6" label="选项 F（可选）"></mdui-text-field>
        </div>

        <mdui-text-field id="question-analysis" label="答案解析" rows="10" style="margin-top: 1rem;"></mdui-text-field>
        <mdui-button id="dialog-ai-analysis-btn" full-width style="margin-top: 1rem;" variant="outlined">AI 生成解析</mdui-button>

        <mdui-button id="dialog-add-btn" full-width style="margin-top: 1rem;">添加</mdui-button>
        <mdui-button id="dialog-cancel-btn" full-width style="margin-top: 1rem;" variant="outlined">取消</mdui-button>

    </mdui-dialog>

</div>
`

export function init(id: string) {

    let homework: any = []

    document.getElementById("new-question-btn")!.addEventListener("click", () => {
        (document.getElementById("new-question-dialog") as Dialog).open = true
    })

    document.getElementById("type-select")!.addEventListener("change", () => {
        const type = (document.getElementById("type-select") as HTMLInputElement).value
        if (type == "select") {
            document.getElementById("options")!.style.display = "flex"
        } else {
            document.getElementById("options")!.style.display = "none"
        }
    })

    document.getElementById("dialog-add-btn")!.addEventListener("click", () => {
        const question: any = {
            type: (document.getElementById("type-select") as HTMLInputElement).value,
            question: (document.querySelector("#question-input") as HTMLInputElement).value,
            analysis: (document.querySelector("#question-analysis") as HTMLInputElement).value,
            options: []
        }


        if ((document.querySelector("#option-1") as HTMLInputElement).value) {
            question.options.push((document.querySelector("#option-1") as HTMLInputElement).value)
        }
        if ((document.querySelector("#option-2") as HTMLInputElement).value) {
            question.options.push((document.querySelector("#option-2") as HTMLInputElement).value)
        }
        if ((document.querySelector("#option-3") as HTMLInputElement).value) {
            question.options.push((document.querySelector("#option-3") as HTMLInputElement).value)
        }
        if ((document.querySelector("#option-4") as HTMLInputElement).value) {
            question.options.push((document.querySelector("#option-4") as HTMLInputElement).value)
        }
        if ((document.querySelector("#option-5") as HTMLInputElement).value) {
            question.options.push((document.querySelector("#option-5") as HTMLInputElement).value)
        }
        if ((document.querySelector("#option-6") as HTMLInputElement).value) {
            question.options.push((document.querySelector("#option-6") as HTMLInputElement).value)
        }

        homework.push(question)
        console.log(homework)
        render();
        (document.getElementById("new-question-dialog") as Dialog).open = false
        clearDialog()
    })

    document.getElementById("dialog-cancel-btn")!.addEventListener("click", () => {
        (document.getElementById("new-question-dialog") as Dialog).open = false
        clearDialog()
    })

    function clearDialog() {
        (document.querySelector("#question-input") as HTMLInputElement).value = "";
        (document.querySelector("#question-analysis") as HTMLInputElement).value = "";
        (document.querySelector("#option-1") as HTMLInputElement).value = "";
        (document.querySelector("#option-2") as HTMLInputElement).value = "";
        (document.querySelector("#option-3") as HTMLInputElement).value = "";
        (document.querySelector("#option-4") as HTMLInputElement).value = "";
        (document.querySelector("#option-5") as HTMLInputElement).value = "";
        (document.querySelector("#option-6") as HTMLInputElement).value = "";
        (document.querySelector("#type-select") as HTMLInputElement).value = "select"
    }

    function render() {
        const homeworkHtml = homework.map((question: any, index: number) => {
            return /*html*/`
            <mdui-card style="margin: 0 2rem;flex-grow: 1;padding: 1.5rem;">
                <div style="font-size: larger;font-weight: bold;margin-bottom: 0.5rem;"><span style="opacity: 0.5;margin-right: 0.5rem;">${index + 1}.</span> ${question.question}</div>
                <div style="display: flex;gap: 0.5rem;flex-direction: column;">
                    ${question.type == "select" ? /*html*/`
                    <mdui-radio-group value="">
                        ${question.options.map((option: any) => /*html*/`<mdui-radio style="width: 100%;" value="${option}">${option}</mdui-radio>`).join("")}
                    </mdui-radio-group>
                    ` : /*html*/`
                    <mdui-text-field label="答案"></mdui-text-field>
                    `}
                </div>
                <mdui-button id="delete-btn-${index}" style="margin-top: 1rem;">删除</mdui-button>
            </mdui-card>
            `
        }).join("")
        document.getElementById("homework")!.innerHTML = homeworkHtml
        console.log(homeworkHtml)

        homework.forEach((_question: any, index: number) => {
            const deleteBtn = document.getElementById("delete-btn-" + index) as HTMLButtonElement
            deleteBtn.addEventListener("click", () => {
                snackbar({ message: "删除成功" })
                homework.splice(index, 1)
                render()
            })
        })
    }

    document.getElementById("publish-btn")!.addEventListener("click", () => {
        const _ = { lessonId: Number(id), problems: homework, token: localStorage.getItem('token') }
        fetch(config.apiEndpoint + '/homeworks/publish', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(_)
        }).then(res => res.json()).then(data => {
            if (data.success) {
                snackbar({ message: "发布成功" })
                setTimeout(() => {
                    location.href = "/#/lesson/" + id
                }, 1000)
            } else {
                snackbar({ message: "发布失败" })
            }
        })
    })

    document.getElementById("dialog-ai-analysis-btn")!.addEventListener("click", () => {
        snackbar({ message: "正在生成答案解析，请稍候..." })
        let problem = (document.querySelector("#question-input") as HTMLInputElement).value
        let option = []
        if ((document.querySelector("#option-1") as HTMLInputElement).value) {
            option.push((document.querySelector("#option-1") as HTMLInputElement).value)
        }
        if ((document.querySelector("#option-2") as HTMLInputElement).value) {
            option.push((document.querySelector("#option-2") as HTMLInputElement).value)
        }
        if ((document.querySelector("#option-3") as HTMLInputElement).value) {
            option.push((document.querySelector("#option-3") as HTMLInputElement).value)
        }
        if ((document.querySelector("#option-4") as HTMLInputElement).value) {
            option.push((document.querySelector("#option-4") as HTMLInputElement).value)
        }
        if ((document.querySelector("#option-5") as HTMLInputElement).value) {
            option.push((document.querySelector("#option-5") as HTMLInputElement).value)
        }
        if ((document.querySelector("#option-6") as HTMLInputElement).value) {
            option.push((document.querySelector("#option-6") as HTMLInputElement).value)
        }

        const _ = { problem, option, token: localStorage.getItem('token') }

        fetch(config.apiEndpoint + '/homework/generate-analysis', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(_)
        }).then(res => res.json()).then(data => {
            if (data.success) {
                snackbar({ message: "生成完毕" });
                (document.querySelector("#question-analysis") as HTMLInputElement).value = data.analysis
            } else {
                snackbar({ message: "生成失败" })
            }
        })
        
        
    })

    console.log("Homework page init", id)
}