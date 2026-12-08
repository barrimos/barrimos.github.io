const DownloadButton = () => {
    // render HTML
    const html = `
        <div class="d-none d-md-flex justify-content-center align-items-center">
            <div class="dropdownDownloadCVBtn">
                <input type="checkbox" class="dropdown-toggle" id="dropdownMenuButton">
                <div class="btnDownload">Download<i class="triangleDownIconBtnDownload fa fa-angle-down"></i></div>
                <div class="dropdown-menu" aria-labelledby="dropdownMenuButton">
                    <a href="https://drive.google.com/file/d/1s0jJGR5HLgXv0iEIcDt1yCHlXGTcSUg9/view?usp=drive_link" class="dropdown-item download resume" download>Resume</a>
                    <a href="https://drive.google.com/file/d/10O2Hs4M-TnkJhY0IOt-GJsjvApg2HmgG/view?usp=sharing" class="dropdown-item download cv" download>CV</a>
                    <a href="https://drive.google.com/drive/folders/1TjzPDrn5HED_HcpkYiL0pAjS6oDqaoYm?usp=sharing" class="dropdown-item download cv" download>Portfolio</a>
                </div>
            </div>
        </div>
    `

    // bind event หลัง DOM ถูก render
    setTimeout(() => {
        const checkbox = document.getElementById("dropdownMenuButton")
        if (checkbox) {
            checkbox.addEventListener("click", e => {
                document.body.addEventListener("click", ev => {
                    if (checkbox.checked && ev.target !== checkbox) {
                        checkbox.checked = false
                    }
                })
            })
        }
    }, 0)

    return html
}

export default DownloadButton
