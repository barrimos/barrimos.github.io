import TopButton from "./TopButton.js"
import migrationListProjects from "./migrationListProjects.js"

/**
 * 
 * @param {*} rootSrc default--> ./
 * @returns 
 */
const Sidemenu = async (rootSrc = './') => {
    return `<div class="hamburger">
    <input type="checkbox" class="toggler" id="btnToggle" autocomplete="off">
    <div class="bars">
        <div class="ham-icon" id="ham-icon"></div>
    </div>
    </div>
    <div class="nav-side-menu" id="sideNav-left">
    <ul class="underlist">
        <li class="list-item data-list-url">
            <a href="/" class="nav-link" title="Home" id="index">
                <div class="nav-icon" data-icon="index">
                    <img src="${rootSrc}src/img/icon/social-23.svg" alt="Home">
                </div>
                <span class="nav-text" data-text="index">HOME</span>
            </a>
        </li>
        <li class="list-item data-list-url">
            <a href="../../profile.html" class="nav-link" title="Profile" id="profile">
                <div class="nav-icon" data-icon="profile">
                    <img src="${rootSrc}src/img/icon/social-09.svg" alt="Profile">
                </div>
                <span class="nav-text" data-text="profile">PROFILE</span>
            </a>
        </li>
        <li class="list-item data-list-url">
            <a href="../../portfolio.html" class="nav-link" title="portfolio" id="portfolio">
                <div class="nav-icon" data-icon="portfolio">
                    <img src="${rootSrc}src/img/icon/social-29.svg" alt="portfolio">
                </div>
                <span class="nav-text" data-text="portfolio">PORTFOLIO</span>
            </a>
        </li>
        <li class="list-item has-treeview data-list-url">
            <a href="javascript:void(0)" class="nav-link btnDropmenu" title="Zxsandbox" id="zxsandbox">
                <div class="nav-icon" data-icon="zxsandbox">
                    <img src="${rootSrc}src/img/icon/social-37.svg" alt="Service">
                </div>
                <span class="nav-text" data-text="zxsandbox">ZXSANDBOX</span>
                <div class="iconArrowdrop">
                    <svg viewbox="0 0 40 40" width="15" heigth="15">
                        <path 
                            d = "M0.5 10 L19 30 L35 10"
                            fill = "none"
                            stroke-width = "4"
                        />
                    </svg>
                </div>
            </a>
            <ul class="underlist" id="projectLists">
                ${
                    await migrationListProjects(rootSrc)
                        .then(html => {
                            return html
                        })
                }
            </ul>
        </li>
        <li class="list-item data-list-url">
            <a href="../../blog.html" class="nav-link" title="Blog" id="blog">
                <div class="nav-icon" data-icon="blog">
                    <img src="${rootSrc}src/img/icon/social-33.svg" alt="Blog">
                </div>
                <span class="nav-text" data-text="blog">BLOG</span>
            </a>
        </li>
        <li class="list-item data-list-url">
            <a href="../../shop.html" class="nav-link" title="Shop" id="shop">
                <div class="nav-icon" data-icon="shop">
                    <img src="${rootSrc}src/img/icon/social-27.svg" alt="Shop">
                </div>
                <span class="nav-text" data-text="shop">SHOP</span>
            </a>
        </li>
        <li class="list-item has-treeview data-list-url">
            <a href="javascript:void(0)" class="nav-link btnDropmenu" title="CV">
                <div class="nav-icon">
                    <img src="${rootSrc}src/img/icon/social-31.svg" alt="Service">
                </div>
                <span class="nav-text">DOWNLOAD</span>
                <div class="iconArrowdrop">
                    <svg viewbox="0 0 40 40" width="15" heigth="15">
                        <path 
                            d = "M0.5 10 L19 30 L35 10"
                            fill = "none"
                            stroke-width = "4"
                        />
                    </svg>
                </div>
            </a>
            <ul class="underlist">
                <li class="list-item list-treeview">
                    <a href="https://drive.google.com/file/d/10O2Hs4M-TnkJhY0IOt-GJsjvApg2HmgG/view?usp=drive_link" title="Download CV" class="nav-link dlbtn-wraper" download>
                        <div class="nav-icon">
                            <img src="${rootSrc}src/img/icon/zmlogo-page-03.png" alt="CV EN">
                        </div>
                        <span class="nav-text">CV EN</span>
                    </a>
                </li>
                <li class="list-item list-treeview">
                    <a href="https://drive.google.com/file/d/1XhkBNQ5otZ6NYgD0DAjDPBXC8Lixqiu_/view?usp=drive_link" title="Download CV" class="nav-link dlbtn-wraper" download>
                        <div class="nav-icon">
                            <img src="${rootSrc}src/img/icon/zmlogo-page-03.png" alt="CV TH">
                        </div>
                        <span class="nav-text">CV TH</span>
                    </a>
                </li>
                <li class="list-item list-treeview">
                    <a href="https://drive.google.com/file/d/1s0jJGR5HLgXv0iEIcDt1yCHlXGTcSUg9/view?usp=drive_link" title="Download Resume" class="nav-link dlbtn-wraper" download>
                        <div class="nav-icon">
                            <img src="${rootSrc}src/img/icon/zmlogo-page-03.png" alt="Resume EN">
                        </div>
                        <span class="nav-text">Resume EN</span>
                    </a>
                </li>
                <li class="list-item list-treeview">
                    <a href="https://drive.google.com/file/d/1jlAnSg7YKnrQQpAJKxR7KLWpyY2PfAFj/view?usp=drive_link" title="Download Resume" class="nav-link dlbtn-wraper" download>
                        <div class="nav-icon">
                            <img src="${rootSrc}src/img/icon/zmlogo-page-03.png" alt="Resume TH">
                        </div>
                        <span class="nav-text">Resume TH</span>
                    </a>
                </li>
                <li class="list-item list-treeview">
                    <a href="https://drive.google.com/file/d/1-L4bea9AJxhgc_X9VUPU9Lt9Ed29S78Z/view?usp=drive_link" title="Download Portfolio" class="nav-link dlbtn-wraper" download>
                        <div class="nav-icon">
                            <img src="${rootSrc}src/img/icon/zmlogo-page-03.png" alt="Portfolio Graphic">
                        </div>
                        <span class="nav-text">Portfolio</span>
                    </a>
                </li>
            </ul>
        </li>
    </ul>
    ${TopButton()}
    </div>`
}

export default Sidemenu