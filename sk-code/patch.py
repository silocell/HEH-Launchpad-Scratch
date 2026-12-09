#!/usr/bin/env python3
"""Turn a checkout of TurboWarp's editor (TurboWarp/scratch-gui, GPL-3.0, itself based on the Scratch editor)
into SK Code. It changes branding and adds SK Code's own extensions; everything else is TurboWarp:
  - the app name (TurboWarp keeps it in one file, src/lib/brand.js, for forks), icons and web-app manifest
  - the default sprite: SK the rabbit (the Scratch Cat and TurboWarp's dango cat aren't ours)
  - SK Code's extensions (sk-code/extensions/*.js) in the Extensions list, trusted like TurboWarp's own
  - a small source link on every page, as the GPL asks
Usage: python3 patch.py <path to TurboWarp scratch-gui>"""
import os, re, shutil, sys
G = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__))
SITE = "https://games.civilinitiatives.org/editor/"
def edit(rel, a, b, count=1):
    p = os.path.join(G, rel); s = open(p).read()
    if a not in s: sys.exit(f"patch: couldn't find {a[:60]!r} in {rel}")
    open(p, "w").write(s.replace(a, b, count))
def cp(src, rel): shutil.copy(os.path.join(H, src), os.path.join(G, rel))

# 1. the name
edit("src/lib/brand.js", "APP_NAME: 'TurboWarp'", "APP_NAME: 'SK Code'")
edit("webpack.config.js", "${APP_NAME} - Run Scratch projects faster", "${APP_NAME} - make games, stories and animations with blocks", 3)

# 2. icons and the web-app manifest
cp("favicon.ico", "static/favicon.ico")
cp("apple-touch-icon.png", "static/images/apple-touch-icon.png")
cp("icon-192.png", "static/images/192.png")
cp("icon-512.png", "static/images/512.png")
p = os.path.join(G, "static/manifest.webmanifest"); s = open(p).read()
s = s.replace("TurboWarp", "SK Code"); s = re.sub(r'"theme_color":\s*"[^"]*"', '"theme_color": "#1c2a6b"', s)
open(p, "w").write(s)

# 3. the default sprite: SK
cp("costume-sk.svg", "src/lib/default-project/dango-cat.svg")
p = os.path.join(G, "src/lib/default-project/project-data.js"); s = open(p).read()
s, n = re.subn(r"rotationCenterX: 30\.\d+,(\s*)rotationCenterY: 58\.\d+", r"rotationCenterX: 48,\1rotationCenterY: 57.6", s)
if n != 1: sys.exit("patch: default costume centre not found")
open(p, "w").write(s)

# 4. SK Code's extensions: trusted (run without a sandbox, like TurboWarp's own) and first in the list
edit("src/containers/tw-security-manager.jsx",
     "url.startsWith('https://extensions.turbowarp.org/') ||",
     "url.startsWith('https://extensions.turbowarp.org/') ||\n\n    // SK Code's own extensions\n"
     f"    url.startsWith('{SITE}sk-extensions/') ||")
EXTS = [  # file, id, name, description
    ("sk-keys", "skkeys", "SK Keys", "Tell capitals from small letters: the exact key typed, typed text, shift and caps lock."),
    ("sk-web", "skweb", "SK Web", "Show a website in a window on the stage. Type just google.com; blank sites get an open-in-new-tab button."),
    ("sk-save", "sksave", "SK Save", "Keep high scores, levels and lists on this device between visits."),
    ("sk-touch", "sktouch", "SK Touch", "Follow more than one finger at once on iPads and phones."),
    ("sk-text", "sktext", "SK Text", "Replace, split, count and search text, telling capitals from small letters."),
]
imports, entries = "", ""
for f, xid, name, desc in EXTS:
    d = "sk_" + xid
    os.makedirs(os.path.join(G, "src/lib/libraries/extensions", d), exist_ok=True)
    cp(f"extensions/{f}.svg", f"src/lib/libraries/extensions/{d}/{f}.svg")
    cp(f"extensions/{f}-small.svg", f"src/lib/libraries/extensions/{d}/{f}-small.svg")
    imports += f"import {xid}Icon from './{d}/{f}.svg';\nimport {xid}Inset from './{d}/{f}-small.svg';\n"
    entries += ("\n    {\n" f"        name: '{name}',\n        extensionId: '{xid}',\n"
                f"        extensionURL: '{SITE}sk-extensions/{f}.js',\n"
                f"        iconURL: {xid}Icon,\n        insetIconURL: {xid}Inset,\n"
                f"        description: '{desc}',\n        tags: ['sk'],\n        featured: true\n    }},")
edit("src/lib/libraries/extensions/index.jsx", "import musicIconURL from './music/music.png';",
     imports + "import musicIconURL from './music/music.png';")
edit("src/lib/libraries/extensions/index.jsx", "export default [", "export default [" + entries)

# 6. SK Code's look: blue accent (TurboWarp's default is red), the SK logo at the start of the menu bar,
#    and no "See Project Page" or "Feedback" buttons (they lead to TurboWarp's own site)
edit("src/lib/themes/index.js", "const ACCENT_DEFAULT = ACCENT_RED;", "const ACCENT_DEFAULT = ACCENT_BLUE;")
cp("logo.svg", "src/components/menu-bar/sk-code-logo.svg")
edit("src/components/menu-bar/menu-bar.jsx", "import advancedIcon from './tw-advanced.svg';",
     "import advancedIcon from './tw-advanced.svg';\nimport skCodeLogo from './sk-code-logo.svg';")
edit("src/components/menu-bar/menu-bar.jsx",
     "                <div className={styles.mainMenu}>\n                    <div className={styles.fileGroup}>",
     "                <div className={styles.mainMenu}>\n                    <div className={styles.fileGroup}>\n"
     "                        <a className={styles.menuBarItem} href=\"https://games.civilinitiatives.org/editor/\" title=\"SK Code\">\n"
     "                            <img src={skCodeLogo} alt=\"SK Code\" style={{height: '30px', display: 'block'}} draggable={false} />\n"
     "                        </a>")
edit("src/components/menu-bar/menu-bar.jsx", "{/* tw: add a feedback button */}\n                    <div className={styles.menuBarItem}>",
     "{/* tw: add a feedback button (SK Code: hidden) */}\n                    <div className={styles.menuBarItem} style={{display: 'none'}}>")
edit("src/playground/render-gui.jsx", "        enableCommunity\n", "        enableCommunity={false}\n")
edit("src/playground/render-interface.jsx", "defaultMessage: 'Run Scratch projects faster',", "defaultMessage: 'Make games, stories and animations with blocks',")

# 5. the source link the GPL asks for, on every page
for page in ("src/playground/index.ejs", "src/playground/simple.ejs"):
    if os.path.exists(os.path.join(G, page)):
        edit(page, "</body>",
             '<a href="https://github.com/silocell/heh-launchpad-scratch/tree/main/sk-code" target="_blank" rel="noopener" '
             'style="position:fixed;right:6px;bottom:4px;z-index:9999;font:11px Helvetica,Arial,sans-serif;color:#7b8496;'
             'text-decoration:none;background:rgba(255,255,255,.85);padding:1px 6px;border-radius:6px" '
             'title="SK Code is based on TurboWarp and Scratch, GPL-3.0">based on TurboWarp &amp; Scratch · source (GPL)</a>\n</body>')

# 6. the loading-screen messages point at SK Code, not at TurboWarp's own app and developer
import re, glob
for page in glob.glob(os.path.join(G, "src/playground/*.ejs")):
    t = open(page, encoding="utf-8").read()
    t = re.sub(r'<p>Consider using <a href="https://desktop\.turbowarp\.org/?">TurboWarp Desktop</a>[^<]*</p>',
               '<p>Turn on JavaScript in your browser to use SK Code.</p>', t)
    t = re.sub(r'<a href="https://scratch\.mit\.edu/users/GarboMuffin/#comments"[^>]*>Please report</a> with the information below\.',
               'Try reloading the page. If it keeps happening, the details below say what went wrong.', t)
    open(page, "w", encoding="utf-8").write(t)

# 7. SK Code's file types. Projects save as .sb3 when they only use Scratch's own blocks and extensions (so
#    they still open in Scratch), and as .skc when they use TurboWarp or SK Code extensions. File > "Save as
#    SK Code file (.skc)" always makes .skc. Sprites export as .sks or as a picture (.png).
SKC_HELPER = """
// SK Code: .sb3 if the project only uses Scratch's own blocks and extensions, otherwise .skc
const SK_CORE = ['motion', 'looks', 'sound', 'event', 'control', 'sensing', 'operator', 'data', 'procedures', 'argument'];
const SK_SCRATCH_EXTENSIONS = ['pen', 'music', 'videoSensing', 'text2speech', 'translate', 'makeymakey', 'microbit', 'ev3',
    'boost', 'wedo2', 'gdxfor'];
const skProjectType = vm => {
    try {
        for (const target of vm.runtime.targets) {
            for (const block of Object.values(target.blocks._blocks)) {
                const prefix = String(block.opcode).split('_')[0];
                if (!SK_CORE.includes(prefix) && !SK_SCRATCH_EXTENSIONS.includes(prefix)) return 'skc';
            }
        }
    } catch (e) {
        return 'skc';
    }
    return 'sb3';
};
const skFileTypes = type => (type === 'skc' ?
    [{description: 'SK Code Project', accept: {'application/octet-stream': '.skc'}}] :
    [{description: 'Scratch 3 Project', accept: {'application/octet-stream': '.sb3'}}]);
"""
D = "src/containers/sb3-downloader.jsx"
edit(D, "import {getShowSaveFilePicker} from '../lib/tw-file-system-access';",
     "import {getShowSaveFilePicker} from '../lib/tw-file-system-access';\n" + SKC_HELPER)
edit(D, "const matches = fileInputFilename.match(/^(.*)\\.sb[23]?$/);", "const matches = fileInputFilename.match(/^(.*)\\.(sb[23]?|skc)$/);")
edit(D, """    downloadProject () {
        if (!this.props.canSaveProject) {
            return;
        }
        this.startedSaving();
        this.props.saveProjectSb3().then(content => {
            this.finishedSaving();
            downloadBlob(this.props.projectFilename, content);
        });
    }""", """    skType (force) {
        return force === 'skc' ? 'skc' : skProjectType(this.props.vm);
    }
    skFilename (force) {
        return this.props.projectFilename.replace(/\\.sb3$/, `.${this.skType(force)}`);
    }
    downloadProject (force) {
        if (!this.props.canSaveProject) {
            return;
        }
        this.startedSaving();
        const filename = this.skFilename(force);
        this.props.saveProjectSb3().then(content => {
            this.finishedSaving();
            downloadBlob(filename, content);
        });
    }""")
edit(D, """    async saveAsNew () {
        if (!this.props.canSaveProject) {
            return;
        }
        try {
            const handle = await this.props.showSaveFilePicker({
                suggestedName: this.props.projectFilename,
                types: [
                    {
                        description: 'Scratch 3 Project',
                        accept: {
                            'application/octet-stream': '.sb3'
                        }
                    }
                ],""", """    async saveAsNew (force) {
        if (!this.props.canSaveProject) {
            return;
        }
        try {
            const handle = await this.props.showSaveFilePicker({
                suggestedName: this.skFilename(force),
                types: skFileTypes(this.skType(force)),""")
edit(D, """    saveToLastFileOrNew () {
        if (this.props.fileHandle) {""", """    saveToLastFileOrNew () {
        // a project that now needs .skc isn't saved over an .sb3 file (or the other way round)
        if (this.props.fileHandle && this.props.fileHandle.name.endsWith(`.${this.skType()}`)) {""")
edit(D, """                saveToLastFileOrNew: this.saveToLastFileOrNew,
                smartSave: this.saveToLastFileOrNew
            } : {
                available: false,""", """                saveToLastFileOrNew: this.saveToLastFileOrNew,
                smartSave: this.saveToLastFileOrNew,
                saveAsSkc: () => this.saveAsNew('skc')
            } : {
                saveAsSkc: () => this.downloadProject('skc'),
                available: false,""")
edit(D, "    projectFilename: getProjectFilename(state.scratchGui.projectTitle, projectTitleInitialState)\n",
     "    projectFilename: getProjectFilename(state.scratchGui.projectTitle, projectTitleInitialState),\n    vm: state.scratchGui.vm\n")

MB = "src/components/menu-bar/menu-bar.jsx"
edit(MB, """                                                                    id="gui.menuBar.downloadToComputer"
                                                                />
                                                            )}
                                                        </MenuItem>
                                                    )}""", """                                                                    id="gui.menuBar.downloadToComputer"
                                                                />
                                                            )}
                                                        </MenuItem>
                                                    )}
                                                    <MenuItem
                                                        onClick={this.getSaveToComputerHandler(extended.saveAsSkc)}
                                                    >
                                                        {'Save as SK Code file (.skc)'}
                                                    </MenuItem>""")

U = "src/lib/sb-file-uploader-hoc.jsx"
edit(U, "'*/*': ['.sb', '.sb2', '.sb3']", "'*/*': ['.sb', '.sb2', '.sb3', '.skc']")
edit(U, "this.inputElement.accept = '.sb,.sb2,.sb3';", "this.inputElement.accept = '.sb,.sb2,.sb3,.skc';")
edit(U, "if (this.fileToUpload.name.endsWith('.sb3')) {", "if (this.fileToUpload.name.endsWith('.sb3') || this.fileToUpload.name.endsWith('.skc')) {")
edit(U, "const matches = fileInputFilename.match(/^(.*)\\.sb[23]?$/);", "const matches = fileInputFilename.match(/^(.*)\\.(sb[23]?|skc)$/);")

edit("src/containers/target-pane.jsx", "downloadBlob(`${spriteName}.sprite3`, content);", "downloadBlob(`${spriteName}.sks`, content);")
edit("src/components/sprite-selector/sprite-selector.jsx", ".sprite2, .sprite3, .gif'", ".sprite2, .sprite3, .sks, .gif'")

C = "src/containers/sprite-selector-item.jsx"
edit(C, "import {getEventXY} from '../lib/touch-utils';", "import {getEventXY} from '../lib/touch-utils';\nimport downloadBlob from '../lib/download-blob';")
edit(C, "            'handleExport',\n", "            'handleExport',\n            'handleExportPng',\n")
edit(C, """    handleRename (e) {""", """    // SK Code: save the sprite's current costume as a picture
    handleExportPng (e) {
        e.stopPropagation();
        const target = this.props.vm.runtime.getTargetById(this.props.id);
        if (!target) return;
        const costume = target.getCostumes()[target.currentCostume];
        const filename = `${target.getName()}.png`;
        if (costume.dataFormat === 'png') {
            downloadBlob(filename, new Blob([costume.asset.data], {type: 'image/png'}));
            return;
        }
        const type = costume.dataFormat === 'svg' ? 'image/svg+xml' : `image/${costume.dataFormat}`;
        const url = URL.createObjectURL(new Blob([costume.asset.data], {type}));
        const img = new Image();
        img.onload = () => {
            const scale = costume.dataFormat === 'svg' ? 2 : 1;
            const size = costume.size || [img.width || 100, img.height || 100];
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.ceil(size[0] * scale));
            canvas.height = Math.max(1, Math.ceil(size[1] * scale));
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            canvas.toBlob(blob => downloadBlob(filename, blob), 'image/png');
        };
        img.src = url;
    }
    handleRename (e) {""")
edit(C, "                onExportButtonClick={onExportButtonClick ? this.handleExport : null}\n",
     "                onExportButtonClick={onExportButtonClick ? this.handleExport : null}\n"
     "                onExportPngButtonClick={onExportButtonClick && vm.runtime.getTargetById(id) ? this.handleExportPng : null}\n")
CI = "src/components/sprite-selector-item/sprite-selector-item.jsx"
edit(CI, """                            id="gui.spriteSelectorItem.contextMenuExport"
                        />
                    </MenuItem>
                ) : null }""", """                            id="gui.spriteSelectorItem.contextMenuExport"
                        />
                    </MenuItem>
                ) : null }
                {props.onExportPngButtonClick ? (
                    <MenuItem onClick={props.onExportPngButtonClick}>
                        {'export as picture (.png)'}
                    </MenuItem>
                ) : null }""")
edit(CI, "    onExportButtonClick: PropTypes.func,\n", "    onExportButtonClick: PropTypes.func,\n    onExportPngButtonClick: PropTypes.func,\n")


# 8. File > "Post to SK Gallery": opens the gallery's post page and hands it the project and a picture of the stage
GALLERY_HELPER = """
// SK Code: send the project (and a small picture of the stage) to the SK Gallery's post page
const SK_GALLERY = 'https://games.civilinitiatives.org';
const skPostToGallery = (vm, title) => {
    const win = window.open(`${SK_GALLERY}/gallery/post.html#from-editor`, '_blank');
    if (!win) {
        // eslint-disable-next-line no-alert
        alert('Allow pop-ups for this site to post to the SK Gallery.');
        return;
    }
    const project = vm.saveProjectSb3('arraybuffer');
    const thumb = new Promise(resolve => {
        setTimeout(() => resolve(null), 3000);
        try {
            vm.renderer.requestSnapshot(url => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = 320;
                    canvas.height = 240;
                    canvas.getContext('2d').drawImage(img, 0, 0, 320, 240);
                    resolve(canvas.toDataURL('image/png'));
                };
                img.onerror = () => resolve(null);
                img.src = url;
            });
        } catch (e) {
            resolve(null);
        }
    });
    const onMessage = e => {
        if (e.origin !== SK_GALLERY || e.source !== win || !e.data || e.data.type !== 'sk-gallery-ready') return;
        window.removeEventListener('message', onMessage);
        Promise.all([project, thumb]).then(([data, picture]) => {
            win.postMessage({type: 'sk-gallery-project', project: data, thumb: picture, title}, SK_GALLERY);
        });
    };
    window.addEventListener('message', onMessage);
};
"""
edit(MB, "import SB3Downloader from '../../containers/sb3-downloader.jsx';",
     "import SB3Downloader from '../../containers/sb3-downloader.jsx';\n" + GALLERY_HELPER)
edit(MB, """                                                        {'Save as SK Code file (.skc)'}
                                                    </MenuItem>""", """                                                        {'Save as SK Code file (.skc)'}
                                                    </MenuItem>
                                                    <MenuItem
                                                        onClick={() => {
                                                            this.props.onRequestCloseFile();
                                                            skPostToGallery(this.props.vm, this.props.projectTitle);
                                                        }}
                                                    >
                                                        {'Post to SK Gallery...'}
                                                    </MenuItem>""")

print("SK Code patch applied")
