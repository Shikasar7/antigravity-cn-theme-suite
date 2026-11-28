(function () {
  'use strict';

  const STORAGE_KEY = 'agy-theme-suite:v3';
  const STYLE_ID = 'agy-theme-suite-style';
  const HOST_ID = 'agy-theme-suite-host';
  const ATTR_THEME = 'data-agy-suite-theme';
  const PAYLOAD = {"defaults":{"theme":"midnight","langZh":true,"htmlPreview":true,"optical":"immersive","showVial":true,"codeFold":true,"autoFollowSystem":false,"lightPair":"warm-paper","darkPair":"midnight","font":"sarasa","radius":"balanced","scale":"100","dockCorner":"bottom-right","autoUpdate":true},"themes":{"midnight":{"id":"midnight","order":1,"shortcut":"Alt+1","name":"黑银丝绸","subtitle":"Obsidian Silver · 黑银 WebGL2 丝绸波浪","mode":"dark","tag":"黑银丝绸","swatches":["#000000","#121316","#E6E8EE","#8E939E","#FFFFFF"],"tokens":{"background":"transparent","content":"rgba(6, 7, 9, 0.52)","shell":"transparent","sidebar":"rgba(10, 11, 14, 0.76)","sidebarMuted":"rgba(255, 255, 255, 0.055)","sidebarSecondary":"rgba(255, 255, 255, 0.10)","onyxFrame":"transparent","onyxRaised":"rgba(18, 19, 23, 0.80)","onyxWell":"rgba(5, 6, 8, 0.68)","onyxSelected":"rgba(255, 255, 255, 0.12)","onyxKey":"rgba(255, 255, 255, 0.11)","glass":"rgba(16, 17, 21, 0.82)","glassBorder":"rgba(255, 255, 255, 0.14)","glassHighlight":"rgba(255, 255, 255, 0.18)","scrim":"rgba(0, 0, 0, 0.66)","card":"rgba(17, 18, 22, 0.80)","popover":"rgba(12, 13, 17, 0.97)","muted":"rgba(255, 255, 255, 0.06)","input":"rgba(15, 16, 20, 0.82)","codeBg":"rgba(8, 9, 11, 0.86)","codeFg":"#CBD5E1","editorCodeBg":"rgba(8, 9, 11, 0.86)","editorLineNumber":"#646873","foreground":"#F4F5F7","mutedForeground":"#9297A3","placeholder":"#686D78","border":"rgba(255, 255, 255, 0.10)","cardBorder":"rgba(255, 255, 255, 0.13)","primary":"#E6E8EE","primaryHover":"#FFFFFF","primaryForeground":"#060708","cta":"#E6E8EE","ctaForeground":"#060708","secondary":"rgba(255, 255, 255, 0.08)","secondaryForeground":"#D5D9E2","accent":"rgba(255, 255, 255, 0.11)","accentForeground":"#FFFFFF","link":"#7DD3FC","ring":"#E6E8EE","focusRing":"rgba(230, 232, 238, 0.44)","focusRingOffset":"rgba(0, 0, 0, 0.85)","homeGlow":"rgba(255, 255, 255, 0.08)","success":"#B6E3C6","warning":"#E8D7A9","error":"#E8A2AA","highlight":"#FFFFFF","selection":"rgba(230, 232, 238, 0.24)","diffInsertLine":"rgba(182, 227, 198, 0.12)","diffInsertText":"rgba(182, 227, 198, 0.24)","diffRemoveLine":"rgba(232, 162, 170, 0.13)","diffRemoveText":"rgba(232, 162, 170, 0.25)","scrollThumb":"rgba(255, 255, 255, 0.22)","scrollThumbHover":"rgba(255, 255, 255, 0.42)","shadowSm":"0 2px 8px rgba(0, 0, 0, 0.48)","shadowMd":"0 6px 20px rgba(0, 0, 0, 0.56)","shadowLg":"0 14px 36px rgba(0, 0, 0, 0.68)","shadow":"0 10px 32px rgba(0, 0, 0, 0.62)","chart1":"#FFFFFF","chart2":"#C5CBD6","chart3":"#959CA8","chart4":"#6F7682","chart5":"#B6E3C6","chart6":"#E8D7A9","auroraA":"rgba(255, 255, 255, 0.08)","auroraB":"rgba(198, 206, 220, 0.07)","auroraC":"rgba(148, 156, 172, 0.06)","spotlight":"rgba(255, 255, 255, 0.06)","ripple":"rgba(240, 244, 250, 0.42)","prismRim":"rgba(228, 232, 240, 0.46)","vialLiquid":"#E2E6EE","vialLiquidDeep":"#7B8290"},"extraCss":"\n      /* === 高级黑银丝绸（Obsidian Silver + WebGL2 PatternWaves Silk） === */\n      html[data-agy-suite-theme=\"midnight\"],\n      html[data-agy-suite-theme=\"midnight\"] body {\n        background-color: #000000 !important;\n      }\n\n      html[data-agy-suite-theme=\"midnight\"] .agy-shell {\n        position: relative;\n        z-index: 1;\n        background: transparent !important;\n      }\n\n      /* 正文阅读区横向黑曜丝绒护盾：中间正文列静谧深邃护眼，向两侧平滑渐隐透出流动银色丝绸波浪 */\n      html[data-agy-suite-theme=\"midnight\"] .agy-inset-shell {\n        background: linear-gradient(\n          90deg,\n          rgba(0, 0, 0, 0.16) 0%,\n          rgba(4, 5, 8, 0.74) 26%,\n          rgba(5, 6, 9, 0.88) 50%,\n          rgba(4, 5, 8, 0.74) 74%,\n          rgba(0, 0, 0, 0.16) 100%\n        ) !important;\n      }\n\n      /* 侧边栏外容器：烟熏黑曜石毛玻璃（排除顶栏与内部嵌套头，防止截断下拉菜单与僵硬叠底） */\n      html[data-agy-suite-theme=\"midnight\"] .agy-shell > .shrink-0.flex.bg-sidebar {\n        background: rgba(8, 9, 12, 0.86) !important;\n        border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;\n      }\n\n      html[data-agy-suite-theme=\"midnight\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col,\n      html[data-agy-suite-theme=\"midnight\"] aside {\n        background: linear-gradient(180deg, rgba(12, 13, 16, 0.82) 0%, rgba(7, 8, 10, 0.76) 100%) !important;\n        backdrop-filter: blur(20px) saturate(110%) !important;\n        -webkit-backdrop-filter: blur(20px) saturate(110%) !important;\n        border-right: 1px solid rgba(255, 255, 255, 0.09) !important;\n      }\n\n      /* 气泡、圆角输入框与卡片：黑曜拉丝银边玻璃（严格排除弹出菜单/浮层/对话框，杜绝透底重影） */\n      html[data-agy-suite-theme=\"midnight\"] .agy-user-bubble,\n      html[data-agy-suite-theme=\"midnight\"] .surface-composer-card,\n      html[data-agy-suite-theme=\"midnight\"] .surface-opaque:not(.border-menu-border):not([role=\"menu\"]):not(.agy-overlay):not([role=\"dialog\"]):not([role=\"listbox\"]),\n      html[data-agy-suite-theme=\"midnight\"] .bg-card:not(.border-menu-border):not([role=\"menu\"]):not(.agy-overlay):not([role=\"dialog\"]):not([role=\"listbox\"]),\n      html[data-agy-suite-theme=\"midnight\"] [data-testid=\"user-message-bubble\"] {\n        background: linear-gradient(180deg, rgba(24, 25, 30, 0.84) 0%, rgba(14, 15, 18, 0.88) 100%) !important;\n        backdrop-filter: blur(22px) saturate(110%) !important;\n        -webkit-backdrop-filter: blur(22px) saturate(110%) !important;\n        border: 1px solid rgba(255, 255, 255, 0.13) !important;\n        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 8px 24px rgba(0, 0, 0, 0.42) !important;\n      }\n\n      /* 弹窗、下拉菜单与二级浮层：高遮罩深黑曜底（97% 不透明 + 24px 磨砂），杜绝文字重影 */\n      html[data-agy-suite-theme=\"midnight\"] [role=\"menu\"],\n      html[data-agy-suite-theme=\"midnight\"] [role=\"menu\"].bg-card,\n      html[data-agy-suite-theme=\"midnight\"] .agy-overlay,\n      html[data-agy-suite-theme=\"midnight\"] .agy-overlay.bg-card,\n      html[data-agy-suite-theme=\"midnight\"] [role=\"dialog\"],\n      html[data-agy-suite-theme=\"midnight\"] [aria-modal=\"true\"],\n      html[data-agy-suite-theme=\"midnight\"] [role=\"listbox\"],\n      html[data-agy-suite-theme=\"midnight\"] [data-testid=\"title-menu-bar\"] .border-menu-border {\n        background: rgba(12, 13, 17, 0.97) !important;\n        backdrop-filter: blur(24px) !important;\n        -webkit-backdrop-filter: blur(24px) !important;\n        border: 1px solid rgba(255, 255, 255, 0.16) !important;\n        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 16px 40px rgba(0, 0, 0, 0.68) !important;\n      }\n\n      /* 激活导航银色极细亮条 */\n      html[data-agy-suite-theme=\"midnight\"] [aria-current=\"page\"],\n      html[data-agy-suite-theme=\"midnight\"] [data-active=\"true\"] {\n        background: rgba(255, 255, 255, 0.11) !important;\n        box-shadow: inset 2px 0 0 #E6E8EE !important;\n      }\n\n      html[data-agy-suite-theme=\"midnight\"] pre,\n      html[data-agy-suite-theme=\"midnight\"] [data-code-block] {\n        background-color: rgba(8, 9, 11, 0.88) !important;\n        backdrop-filter: blur(18px) !important;\n        border: 1px solid rgba(255, 255, 255, 0.12) !important;\n      }\n\n      html[data-agy-suite-theme=\"midnight\"] .bg-white {\n        background-color: rgba(20, 21, 26, 0.86) !important;\n      }\n\n      html[data-agy-suite-theme=\"midnight\"] .text-black {\n        color: #F4F5F7 !important;\n      }\n    "},"warm-paper":{"id":"warm-paper","order":2,"shortcut":"Alt+2","name":"暖纸莫兰迪","subtitle":"暖调浅色 · 古典矿物配色","mode":"light","tag":"日间暖纸","swatches":["#EFE9DC","#F6F2E9","#54736A","#A86753","#2F2C27"],"tokens":{"background":"#F6F2E9","content":"#F6F2E9","shell":"#ECE6D8","sidebar":"#EFE9DC","sidebarMuted":"rgba(65, 56, 42, 0.048)","sidebarSecondary":"rgba(65, 56, 42, 0.085)","onyxFrame":"#ECE6D8","onyxRaised":"#FAF7F0","onyxWell":"rgba(65, 56, 42, 0.06)","onyxSelected":"#E4DCCB","onyxKey":"#FAF7F0","glass":"rgba(249, 245, 237, 0.92)","glassBorder":"rgba(92, 80, 62, 0.12)","glassHighlight":"rgba(255, 253, 248, 0.85)","scrim":"rgba(42, 36, 28, 0.26)","card":"#FAF7F0","popover":"#FBF8F2","muted":"rgba(65, 56, 42, 0.048)","input":"#FAF7F0","codeBg":"#EFEAE0","codeFg":"#9A4D38","editorCodeBg":"#EFEAE0","editorLineNumber":"#8C8375","foreground":"#2F2C27","mutedForeground":"#736C61","placeholder":"#948B7E","border":"rgba(72, 61, 44, 0.11)","cardBorder":"rgba(72, 61, 44, 0.13)","primary":"#54736A","primaryHover":"#46625A","primaryForeground":"#FAF7F0","cta":"#54736A","ctaForeground":"#FAF7F0","secondary":"rgba(72, 61, 44, 0.075)","secondaryForeground":"#474139","accent":"#E7E1D3","accentForeground":"#2A403A","link":"#19766A","ring":"#54736A","focusRing":"rgba(84, 115, 106, 0.34)","focusRingOffset":"rgba(246, 242, 233, 0.85)","homeGlow":"rgba(84, 115, 106, 0.10)","success":"#4F775C","warning":"#B5834B","error":"#B5524C","highlight":"#A86753","selection":"rgba(84, 115, 106, 0.20)","diffInsertLine":"rgba(79, 119, 92, 0.13)","diffInsertText":"rgba(79, 119, 92, 0.24)","diffRemoveLine":"rgba(181, 82, 76, 0.13)","diffRemoveText":"rgba(181, 82, 76, 0.24)","scrollThumb":"rgba(115, 108, 97, 0.26)","scrollThumbHover":"rgba(115, 108, 97, 0.45)","shadowSm":"0 1px 3px rgba(68, 56, 38, 0.07)","shadowMd":"0 4px 12px rgba(68, 56, 38, 0.08)","shadowLg":"0 10px 26px rgba(68, 56, 38, 0.11)","shadow":"0 6px 24px rgba(68, 56, 38, 0.10)","chart1":"#54736A","chart2":"#A86753","chart3":"#8E5A6B","chart4":"#B5834B","chart5":"#6C7D8E","chart6":"#4F775C","auroraA":"rgba(84, 115, 106, 0.15)","auroraB":"rgba(168, 103, 83, 0.12)","auroraC":"rgba(214, 184, 134, 0.14)","spotlight":"rgba(84, 115, 106, 0.08)","ripple":"rgba(84, 115, 106, 0.34)","prismRim":"rgba(84, 115, 106, 0.42)","vialLiquid":"#54736A","vialLiquidDeep":"#84A398"},"extraCss":"\n      html[data-agy-suite-theme=\"warm-paper\"] pre,\n      html[data-agy-suite-theme=\"warm-paper\"] [data-code-block] {\n        background-color: #EFEAE0 !important;\n        border-color: rgba(72, 61, 44, 0.13) !important;\n      }\n      html[data-agy-suite-theme=\"warm-paper\"] .bg-white {\n        background-color: #FAF7F0 !important;\n      }\n    "},"warm-obsidian":{"id":"warm-obsidian","order":3,"shortcut":"Alt+3","name":"墨玉暖暗","subtitle":"暖调深色护眼 · 零冷蓝光","mode":"dark","tag":"深夜暖暗","swatches":["#151411","#1C1A17","#D4956A","#8FA893","#EAE3D6"],"tokens":{"background":"#1C1A17","content":"#1C1A17","shell":"#141310","sidebar":"#161512","sidebarMuted":"rgba(234, 227, 214, 0.05)","sidebarSecondary":"rgba(234, 227, 214, 0.09)","onyxFrame":"#141310","onyxRaised":"#25221E","onyxWell":"rgba(14, 13, 10, 0.56)","onyxSelected":"#2E2923","onyxKey":"#302B25","glass":"rgba(28, 26, 23, 0.92)","glassBorder":"rgba(212, 149, 106, 0.14)","glassHighlight":"rgba(255, 245, 230, 0.05)","scrim":"rgba(8, 7, 5, 0.62)","card":"#25221E","popover":"#24211D","muted":"rgba(234, 227, 214, 0.055)","input":"#221F1B","codeBg":"#141310","codeFg":"#E2C08D","editorCodeBg":"#141310","editorLineNumber":"#7D7467","foreground":"#EAE3D6","mutedForeground":"#9E9587","placeholder":"#7D7467","border":"rgba(234, 227, 214, 0.09)","cardBorder":"rgba(234, 227, 214, 0.11)","primary":"#D4956A","primaryHover":"#E0A67E","primaryForeground":"#151411","cta":"#D4956A","ctaForeground":"#151411","secondary":"rgba(234, 227, 214, 0.08)","secondaryForeground":"#D6CEC0","accent":"#302A23","accentForeground":"#F3DFCF","link":"#E2B086","ring":"#D4956A","focusRing":"rgba(212, 149, 106, 0.42)","focusRingOffset":"rgba(28, 26, 23, 0.85)","homeGlow":"rgba(212, 149, 106, 0.12)","success":"#8FA893","warning":"#E2C08D","error":"#D9776C","highlight":"#E2C08D","selection":"rgba(212, 149, 106, 0.26)","diffInsertLine":"rgba(143, 168, 147, 0.14)","diffInsertText":"rgba(143, 168, 147, 0.26)","diffRemoveLine":"rgba(217, 119, 108, 0.14)","diffRemoveText":"rgba(217, 119, 108, 0.26)","scrollThumb":"rgba(158, 149, 135, 0.26)","scrollThumbHover":"rgba(158, 149, 135, 0.45)","shadowSm":"0 2px 6px rgba(6, 5, 4, 0.34)","shadowMd":"0 6px 18px rgba(6, 5, 4, 0.42)","shadowLg":"0 12px 32px rgba(6, 5, 4, 0.52)","shadow":"0 10px 30px rgba(6, 5, 4, 0.46)","chart1":"#D4956A","chart2":"#8FA893","chart3":"#E2C08D","chart4":"#C2827A","chart5":"#96A6B0","chart6":"#B89D7A","auroraA":"rgba(212, 149, 106, 0.20)","auroraB":"rgba(143, 168, 147, 0.15)","auroraC":"rgba(226, 192, 141, 0.12)","spotlight":"rgba(212, 149, 106, 0.10)","ripple":"rgba(212, 149, 106, 0.40)","prismRim":"rgba(212, 149, 106, 0.48)","vialLiquid":"#D4956A","vialLiquidDeep":"#8FA893"},"extraCss":"\n      html[data-agy-suite-theme=\"warm-obsidian\"] pre,\n      html[data-agy-suite-theme=\"warm-obsidian\"] [data-code-block] {\n        background-color: #141310 !important;\n        border-color: rgba(234, 227, 214, 0.10) !important;\n      }\n      html[data-agy-suite-theme=\"warm-obsidian\"] .bg-white {\n        background-color: #25221E !important;\n      }\n      html[data-agy-suite-theme=\"warm-obsidian\"] .text-black {\n        color: #EAE3D6 !important;\n      }\n    "},"frosted-ceramic":{"id":"frosted-ceramic","order":4,"shortcut":"Alt+4","name":"霜瓷极简","subtitle":"现代通透浅色 · Bento 质感","mode":"light","tag":"通透极简","swatches":["#EEF2F8","#FFFFFF","#4F6DF5","#7C5CFA","#181C24"],"tokens":{"background":"#F4F6FA","content":"#FAFBFD","shell":"#EBEEF5","sidebar":"#EFF2F8","sidebarMuted":"rgba(24, 28, 36, 0.042)","sidebarSecondary":"rgba(79, 109, 245, 0.085)","onyxFrame":"#EBEEF5","onyxRaised":"#FFFFFF","onyxWell":"rgba(24, 28, 36, 0.048)","onyxSelected":"#E5ECFC","onyxKey":"#FFFFFF","glass":"rgba(255, 255, 255, 0.86)","glassBorder":"rgba(79, 109, 245, 0.12)","glassHighlight":"rgba(255, 255, 255, 0.96)","scrim":"rgba(15, 23, 42, 0.24)","card":"#FFFFFF","popover":"#FFFFFF","muted":"rgba(24, 28, 36, 0.042)","input":"#FFFFFF","codeBg":"#F1F5FA","codeFg":"#3248A8","editorCodeBg":"#F1F5FA","editorLineNumber":"#8591A6","foreground":"#181C24","mutedForeground":"#647084","placeholder":"#8B96A8","border":"rgba(24, 28, 36, 0.085)","cardBorder":"rgba(24, 28, 36, 0.095)","primary":"#4F6DF5","primaryHover":"#3D5BE3","primaryForeground":"#FFFFFF","cta":"#4F6DF5","ctaForeground":"#FFFFFF","secondary":"rgba(24, 28, 36, 0.055)","secondaryForeground":"#333C4D","accent":"#EEF2FF","accentForeground":"#334EC7","link":"#4360E8","ring":"#4F6DF5","focusRing":"rgba(79, 109, 245, 0.30)","focusRingOffset":"rgba(255, 255, 255, 0.9)","homeGlow":"rgba(79, 109, 245, 0.11)","success":"#16A368","warning":"#D9822B","error":"#DC4C64","highlight":"#7C5CFA","selection":"rgba(79, 109, 245, 0.18)","diffInsertLine":"rgba(22, 163, 104, 0.11)","diffInsertText":"rgba(22, 163, 104, 0.22)","diffRemoveLine":"rgba(220, 76, 100, 0.11)","diffRemoveText":"rgba(220, 76, 100, 0.22)","scrollThumb":"rgba(100, 112, 132, 0.22)","scrollThumbHover":"rgba(100, 112, 132, 0.42)","shadowSm":"0 1px 3px rgba(24, 28, 36, 0.06)","shadowMd":"0 4px 14px rgba(24, 28, 36, 0.07)","shadowLg":"0 12px 28px rgba(24, 28, 36, 0.10)","shadow":"0 8px 26px rgba(24, 28, 36, 0.09)","chart1":"#4F6DF5","chart2":"#7C5CFA","chart3":"#0F9D8A","chart4":"#D9822B","chart5":"#DC4C64","chart6":"#38BDF8","auroraA":"rgba(79, 109, 245, 0.14)","auroraB":"rgba(124, 92, 250, 0.12)","auroraC":"rgba(56, 189, 248, 0.11)","spotlight":"rgba(79, 109, 245, 0.08)","ripple":"rgba(79, 109, 245, 0.34)","prismRim":"rgba(79, 109, 245, 0.44)","vialLiquid":"#4F6DF5","vialLiquidDeep":"#7C5CFA"},"extraCss":"\n      html[data-agy-suite-theme=\"frosted-ceramic\"] pre,\n      html[data-agy-suite-theme=\"frosted-ceramic\"] [data-code-block] {\n        background-color: #F1F5FA !important;\n        border-color: rgba(24, 28, 36, 0.085) !important;\n        box-shadow: 0 2px 10px rgba(24, 28, 36, 0.035);\n      }\n    "},"storm-glass":{"id":"storm-glass","order":5,"shortcut":"Alt+5","name":"苹果液态玻璃","subtitle":"Apple Liquid Glass · 极简通透磨砂玻璃","mode":"dark","tag":"液态玻璃","swatches":["#0B1117","#162430","#FFFFFF","#A5D8FF","#58B5C4"],"tokens":{"background":"transparent","content":"transparent","shell":"transparent","sidebar":"rgba(255, 255, 255, 0.065)","sidebarMuted":"rgba(255, 255, 255, 0.06)","sidebarSecondary":"rgba(255, 255, 255, 0.11)","onyxFrame":"transparent","onyxRaised":"rgba(255, 255, 255, 0.10)","onyxWell":"rgba(6, 12, 18, 0.32)","onyxSelected":"rgba(255, 255, 255, 0.14)","onyxKey":"rgba(255, 255, 255, 0.13)","glass":"rgba(255, 255, 255, 0.105)","glassBorder":"rgba(255, 255, 255, 0.16)","glassHighlight":"rgba(255, 255, 255, 0.26)","scrim":"rgba(5, 10, 16, 0.46)","card":"rgba(255, 255, 255, 0.095)","popover":"rgba(14, 22, 32, 0.96)","muted":"rgba(255, 255, 255, 0.07)","input":"rgba(255, 255, 255, 0.09)","codeBg":"rgba(8, 13, 20, 0.66)","codeFg":"#E6F4FF","editorCodeBg":"rgba(8, 13, 20, 0.66)","editorLineNumber":"rgba(255, 255, 255, 0.44)","foreground":"#F7FAFC","mutedForeground":"rgba(235, 243, 250, 0.70)","placeholder":"rgba(235, 243, 250, 0.50)","border":"rgba(255, 255, 255, 0.12)","cardBorder":"rgba(255, 255, 255, 0.16)","primary":"#FFFFFF","primaryHover":"rgba(255, 255, 255, 0.90)","primaryForeground":"#0B1117","cta":"#FFFFFF","ctaForeground":"#0B1117","secondary":"rgba(255, 255, 255, 0.11)","secondaryForeground":"#F7FAFC","accent":"rgba(255, 255, 255, 0.14)","accentForeground":"#FFFFFF","link":"#99DBFF","ring":"rgba(255, 255, 255, 0.72)","focusRing":"rgba(255, 255, 255, 0.55)","focusRingOffset":"rgba(11, 17, 23, 0.5)","homeGlow":"rgba(130, 198, 255, 0.12)","success":"#7EE8B8","warning":"#FFE39A","error":"#FF9AA8","highlight":"#99DBFF","selection":"rgba(153, 219, 255, 0.24)","diffInsertLine":"rgba(126, 232, 184, 0.13)","diffInsertText":"rgba(126, 232, 184, 0.25)","diffRemoveLine":"rgba(255, 154, 168, 0.13)","diffRemoveText":"rgba(255, 154, 168, 0.25)","scrollThumb":"rgba(255, 255, 255, 0.22)","scrollThumbHover":"rgba(255, 255, 255, 0.42)","shadowSm":"0 2px 10px rgba(0, 0, 0, 0.16)","shadowMd":"0 8px 24px rgba(0, 0, 0, 0.22)","shadowLg":"0 16px 40px rgba(0, 0, 0, 0.30)","shadow":"0 12px 34px rgba(0, 0, 0, 0.28)","chart1":"#FFFFFF","chart2":"#99DBFF","chart3":"#7EE8B8","chart4":"#FFE39A","chart5":"#84C5F4","chart6":"#5EC4D4","auroraA":"rgba(110, 178, 240, 0.14)","auroraB":"rgba(165, 224, 242, 0.11)","auroraC":"rgba(72, 150, 172, 0.12)","spotlight":"rgba(255, 255, 255, 0.06)","ripple":"rgba(255, 255, 255, 0.40)","prismRim":"rgba(255, 255, 255, 0.42)","vialLiquid":"#99DBFF","vialLiquidDeep":"#4F93B8"},"extraCss":"\n      /* === 苹果极简液态玻璃（Apple Liquid Glass — 无杂乱背景图，纯粹细腻深雾渐变 + 通透毛玻璃） === */\n      @keyframes agyGlassSheen {\n        from { transform: translate3d(-150%, 0, 0) skewX(-18deg); }\n        to   { transform: translate3d(260%, 0, 0) skewX(-18deg); }\n      }\n\n      html[data-agy-suite-theme=\"storm-glass\"],\n      html[data-agy-suite-theme=\"storm-glass\"] body {\n        background-color: #0B1117 !important;\n        background-image:\n          radial-gradient(ellipse 72% 55% at 14% 8%, rgba(76, 138, 196, 0.22) 0%, transparent 64%),\n          radial-gradient(ellipse 64% 48% at 88% 16%, rgba(56, 152, 168, 0.15) 0%, transparent 62%),\n          radial-gradient(ellipse 70% 48% at 52% 100%, rgba(34, 72, 110, 0.18) 0%, transparent 66%),\n          linear-gradient(180deg, #0E1620 0%, #0A1017 55%, #070C12 100%) !important;\n        background-attachment: fixed !important;\n        font-feature-settings: \"kern\" 1;\n      }\n\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-shell {\n        background: transparent !important;\n      }\n\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-inset-shell {\n        background: transparent !important;\n      }\n\n      /* 顶栏：干净一体半透明，不设 backdrop-filter 以免截断左上角下拉菜单 */\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-shell > .shrink-0.flex.bg-sidebar {\n        background: rgba(14, 21, 30, 0.72) !important;\n        border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;\n      }\n\n      /* 左侧边栏外层：Apple macOS 柔和磨砂玻璃（仅作用于外层，绝不叠多层灰块） */\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col,\n      html[data-agy-suite-theme=\"storm-glass\"] aside {\n        background: linear-gradient(180deg, rgba(255, 255, 255, 0.075) 0%, rgba(255, 255, 255, 0.045) 100%) !important;\n        backdrop-filter: blur(28px) saturate(160%) !important;\n        -webkit-backdrop-filter: blur(28px) saturate(160%) !important;\n        border-right: 1px solid rgba(255, 255, 255, 0.10) !important;\n      }\n\n      /* 侧栏会话项与项目项：Apple 柔和圆角胶囊，取消僵硬方框 */\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-inset-shell .bg-sidebar button,\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-inset-shell .bg-sidebar a {\n        border-radius: 10px !important;\n        border-color: transparent !important;\n      }\n\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-inset-shell .bg-sidebar button:hover,\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-inset-shell .bg-sidebar a:hover {\n        background: rgba(255, 255, 255, 0.085) !important;\n      }\n\n      /* 液态玻璃主卡片 / 圆角输入框 / 气泡 / 右侧面板：Apple 连续大圆角 + 28px 磨砂玻璃 + 镜面高光（严禁对 .surface-opaque/.bg-card 覆盖 position 以免破坏绝对定位下拉菜单） */\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-user-bubble {\n        position: relative;\n      }\n\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-user-bubble,\n      html[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card,\n      html[data-agy-suite-theme=\"storm-glass\"] .surface-opaque:not(.border-menu-border):not([role=\"menu\"]):not(.agy-overlay):not([role=\"dialog\"]):not([role=\"listbox\"]),\n      html[data-agy-suite-theme=\"storm-glass\"] .bg-card:not(.border-menu-border):not([role=\"menu\"]):not(.agy-overlay):not([role=\"dialog\"]):not([role=\"listbox\"]),\n      html[data-agy-suite-theme=\"storm-glass\"] [data-testid=\"user-message-bubble\"] {\n        background: linear-gradient(180deg, rgba(255, 255, 255, 0.115) 0%, rgba(255, 255, 255, 0.075) 100%) !important;\n        backdrop-filter: blur(28px) saturate(165%) !important;\n        -webkit-backdrop-filter: blur(28px) saturate(165%) !important;\n        border: 1px solid rgba(255, 255, 255, 0.16) !important;\n        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 8px 28px rgba(0, 0, 0, 0.20) !important;\n      }\n\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-user-bubble::after {\n        content: \"\";\n        position: absolute;\n        inset: 0;\n        width: 38%;\n        background: linear-gradient(100deg, transparent 0%, rgba(255, 255, 255, 0.14) 50%, transparent 100%);\n        pointer-events: none;\n        animation: agyGlassSheen 1.15s cubic-bezier(0.22, 0.61, 0.36, 1) 0.45s 1 both;\n      }\n\n      /* 弹窗、二级子菜单与左上角下拉菜单：96% 高遮罩深雾磨砂玻璃，保证文字 100% 清晰零重影 */\n      html[data-agy-suite-theme=\"storm-glass\"] [role=\"menu\"],\n      html[data-agy-suite-theme=\"storm-glass\"] [role=\"menu\"].bg-card,\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-overlay,\n      html[data-agy-suite-theme=\"storm-glass\"] .agy-overlay.bg-card,\n      html[data-agy-suite-theme=\"storm-glass\"] [role=\"dialog\"],\n      html[data-agy-suite-theme=\"storm-glass\"] [aria-modal=\"true\"],\n      html[data-agy-suite-theme=\"storm-glass\"] [role=\"listbox\"],\n      html[data-agy-suite-theme=\"storm-glass\"] [data-testid=\"title-menu-bar\"] .border-menu-border {\n        background: rgba(14, 22, 32, 0.96) !important;\n        backdrop-filter: blur(28px) saturate(160%) !important;\n        -webkit-backdrop-filter: blur(28px) saturate(160%) !important;\n        border: 1px solid rgba(255, 255, 255, 0.20) !important;\n        border-radius: 12px !important;\n        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 18px 44px rgba(0, 0, 0, 0.54) !important;\n      }\n\n      /* 激活会话项：Apple 轻盈磨砂白胶囊 */\n      html[data-agy-suite-theme=\"storm-glass\"] [aria-current=\"page\"],\n      html[data-agy-suite-theme=\"storm-glass\"] [data-active=\"true\"] {\n        background: rgba(255, 255, 255, 0.14) !important;\n        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.20) !important;\n      }\n\n      /* 代码块：深邃烟熏磨砂玻璃 */\n      html[data-agy-suite-theme=\"storm-glass\"] pre,\n      html[data-agy-suite-theme=\"storm-glass\"] [data-code-block] {\n        background: rgba(8, 13, 20, 0.68) !important;\n        backdrop-filter: blur(22px) saturate(140%) !important;\n        -webkit-backdrop-filter: blur(22px) saturate(140%) !important;\n        border: 1px solid rgba(255, 255, 255, 0.13) !important;\n        border-radius: 14px !important;\n      }\n\n      html[data-agy-suite-theme=\"storm-glass\"] .bg-white {\n        background: rgba(255, 255, 255, 0.12) !important;\n        backdrop-filter: blur(24px) saturate(150%) !important;\n      }\n\n      html[data-agy-suite-theme=\"storm-glass\"] .text-black {\n        color: #F7FAFC !important;\n      }\n    "},"crimson-ink":{"id":"crimson-ink","order":6,"shortcut":"Alt+6","name":"绯墨撞色","subtitle":"Crimson Ink · P5 潮流游戏 UI × 黑白红排版","mode":"light","tag":"P5 黑白红","swatches":["#0C0C0E","#EBEAE4","#E60012","#F5F4EE","#18181B"],"tokens":{"background":"#EBEAE4","content":"transparent","shell":"transparent","sidebar":"#0B0B0D","sidebarMuted":"rgba(255, 255, 255, 0.08)","sidebarSecondary":"rgba(230, 0, 18, 0.26)","onyxFrame":"transparent","onyxRaised":"#F5F4EE","onyxWell":"rgba(12, 12, 14, 0.06)","onyxSelected":"rgba(230, 0, 18, 0.16)","onyxKey":"#F5F4EE","glass":"rgba(245, 244, 238, 0.94)","glassBorder":"rgba(12, 12, 14, 0.26)","glassHighlight":"rgba(255, 255, 255, 0.88)","scrim":"rgba(12, 12, 14, 0.44)","card":"#F5F4EE","popover":"#F5F4EE","muted":"rgba(12, 12, 14, 0.06)","input":"#F5F4EE","codeBg":"#0C0C0E","codeFg":"#F5F4EF","editorCodeBg":"#0C0C0E","editorLineNumber":"#71717A","foreground":"#101012","mutedForeground":"#56565E","placeholder":"#85858E","border":"rgba(12, 12, 14, 0.20)","cardBorder":"#0C0C0E","primary":"#E60012","primaryHover":"#C80010","primaryForeground":"#FFFFFF","cta":"#E60012","ctaForeground":"#FFFFFF","secondary":"rgba(12, 12, 14, 0.08)","secondaryForeground":"#141418","accent":"rgba(230, 0, 18, 0.10)","accentForeground":"#C40010","link":"#D80011","ring":"#E60012","focusRing":"rgba(230, 0, 18, 0.40)","focusRingOffset":"#EBEAE4","homeGlow":"rgba(230, 0, 18, 0.08)","success":"#166534","warning":"#9A3412","error":"#E60012","highlight":"#E60012","selection":"rgba(230, 0, 18, 0.20)","diffInsertLine":"rgba(22, 101, 52, 0.10)","diffInsertText":"rgba(22, 101, 52, 0.22)","diffRemoveLine":"rgba(230, 0, 18, 0.10)","diffRemoveText":"rgba(230, 0, 18, 0.22)","scrollThumb":"#0C0C0E","scrollThumbHover":"#E60012","shadowSm":"2px 2px 0 rgba(12, 12, 14, 0.24)","shadowMd":"4px 4px 0 #0C0C0E","shadowLg":"5px 5px 0 #E60012","shadow":"4px 4px 0 #0C0C0E","chart1":"#E60012","chart2":"#0C0C0E","chart3":"#52525B","chart4":"#FF2A3B","chart5":"#27272A","chart6":"#9F1239","auroraA":"rgba(230, 0, 18, 0.07)","auroraB":"rgba(12, 12, 14, 0.05)","auroraC":"rgba(230, 0, 18, 0.05)","spotlight":"rgba(230, 0, 18, 0.04)","ripple":"rgba(230, 0, 18, 0.46)","prismRim":"#E60012","vialLiquid":"#E60012","vialLiquidDeep":"#8F000B"},"extraCss":"\n      /* === 绯墨撞色（Crimson Ink — 极简颗粒宣纸 × 杂志棱角排版 × 硬核偏移朱砂投影） === */\n      html[data-agy-suite-theme=\"crimson-ink\"],\n      html[data-agy-suite-theme=\"crimson-ink\"] body {\n        background-color: #EBEAE4 !important;\n        background-image: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201600%20960%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Cdefs%3E%3Cfilter%20id%3D%22paper%22%20x%3D%220%25%22%20y%3D%220%25%22%20width%3D%22100%25%22%20height%3D%22100%25%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.82%22%20numOctaves%3D%223%22%20stitchTiles%3D%22stitch%22%20result%3D%22n%22%2F%3E%3CfeColorMatrix%20type%3D%22saturate%22%20values%3D%220%22%2F%3E%3CfeComponentTransfer%3E%3CfeFuncA%20type%3D%22linear%22%20slope%3D%220.032%22%2F%3E%3C%2FfeComponentTransfer%3E%3C%2Ffilter%3E%3Cpattern%20id%3D%22p5dots%22%20width%3D%2212%22%20height%3D%2212%22%20patternUnits%3D%22userSpaceOnUse%22%20patternTransform%3D%22rotate(-14)%22%3E%3Ccircle%20cx%3D%223%22%20cy%3D%223%22%20r%3D%221.65%22%20fill%3D%22%230C0C0E%22%20fill-opacity%3D%220.14%22%2F%3E%3C%2Fpattern%3E%3Cpattern%20id%3D%22p5dotsRed%22%20width%3D%2210%22%20height%3D%2210%22%20patternUnits%3D%22userSpaceOnUse%22%20patternTransform%3D%22rotate(-14)%22%3E%3Ccircle%20cx%3D%223%22%20cy%3D%223%22%20r%3D%221.4%22%20fill%3D%22%23E60012%22%20fill-opacity%3D%220.22%22%2F%3E%3C%2Fpattern%3E%3C%2Fdefs%3E%3Crect%20width%3D%221600%22%20height%3D%22960%22%20fill%3D%22%23EBEAE4%22%2F%3E%3Crect%20width%3D%221600%22%20height%3D%22960%22%20filter%3D%22url(%23paper)%22%2F%3E%3Cg%3E%3Cpolygon%20points%3D%221175%2C168%201605%2C36%201605%2C212%201280%2C248%22%20fill%3D%22url(%23p5dots)%22%2F%3E%3Cpolygon%20points%3D%221310%2C205%201605%2C122%201605%2C182%201352%2C232%22%20fill%3D%22url(%23p5dotsRed)%22%2F%3E%3Cpolygon%20points%3D%221186%2C144%201608%2C28%201608%2C96%201236%2C174%22%20fill%3D%22%230C0C0E%22%20stroke%3D%22%23F5F4EF%22%20stroke-width%3D%225%22%20stroke-linejoin%3D%22miter%22%2F%3E%3Cpolygon%20points%3D%221126%2C192%201528%2C70%201546%2C104%201166%2C214%22%20fill%3D%22%23E60012%22%20stroke%3D%22%230C0C0E%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22miter%22%2F%3E%3Cpolygon%20points%3D%221078%2C176%201228%2C130%201232%2C138%201094%2C182%22%20fill%3D%22%230C0C0E%22%20fill-opacity%3D%220.88%22%2F%3E%3Cpolygon%20points%3D%221264%2C218%201436%2C164%201440%2C170%201278%2C224%22%20fill%3D%22%23E60012%22%20fill-opacity%3D%220.85%22%2F%3E%3Cg%20transform%3D%22translate(1434%2C%20114)%20rotate(-14)%22%3E%3Cpolygon%20points%3D%220%2C-36%2010%2C-11%2036%2C-11%2015%2C5%2023%2C31%200%2C15%20-23%2C31%20-15%2C5%20-36%2C-11%20-10%2C-11%22%20transform%3D%22translate(6%2C%205)%22%20fill%3D%22%23E60012%22%2F%3E%3Cpolygon%20points%3D%220%2C-36%2010%2C-11%2036%2C-11%2015%2C5%2023%2C31%200%2C15%20-23%2C31%20-15%2C5%20-36%2C-11%20-10%2C-11%22%20fill%3D%22%230C0C0E%22%20stroke%3D%22%23F5F4EF%22%20stroke-width%3D%224.5%22%20stroke-linejoin%3D%22miter%22%2F%3E%3Cpolygon%20points%3D%220%2C-16%204.5%2C-5%2016%2C-5%206.8%2C2.2%2010%2C13.5%200%2C6.8%20-10%2C13.5%20-6.8%2C2.2%20-16%2C-5%20-4.5%2C-5%22%20fill%3D%22%23F5F4EF%22%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%22translate(1262%2C%20162)%20rotate(18)%22%3E%3Cpolygon%20points%3D%220%2C-17%204.8%2C-5.2%2017%2C-5.2%207.2%2C2.4%2010.8%2C14.5%200%2C7.2%20-10.8%2C14.5%20-7.2%2C2.4%20-17%2C-5.2%20-4.8%2C-5.2%22%20fill%3D%22%23E60012%22%20stroke%3D%22%23F5F4EF%22%20stroke-width%3D%223%22%20stroke-linejoin%3D%22miter%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3Cg%3E%3Cpolygon%20points%3D%221392%2C964%201604%2C842%201604%2C964%22%20fill%3D%22url(%23p5dots)%22%2F%3E%3Cpolygon%20points%3D%221442%2C964%201604%2C876%201604%2C912%201496%2C964%22%20fill%3D%22%230C0C0E%22%20stroke%3D%22%23F5F4EF%22%20stroke-width%3D%224%22%2F%3E%3Cpolygon%20points%3D%221488%2C964%201604%2C904%201604%2C926%201524%2C964%22%20fill%3D%22%23E60012%22%2F%3E%3Cg%20transform%3D%22translate(1522%2C%20898)%20rotate(-18)%22%3E%3Cpolygon%20points%3D%220%2C-13%203.6%2C-4%2013%2C-4%205.5%2C1.8%208.2%2C11%200%2C5.5%20-8.2%2C11%20-5.5%2C1.8%20-13%2C-4%20-3.6%2C-4%22%20fill%3D%22%23E60012%22%20stroke%3D%22%23F5F4EF%22%20stroke-width%3D%222.5%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\") !important;\n        background-size: cover !important;\n        background-position: right top !important;\n        background-attachment: fixed !important;\n      }\n\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-shell,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell > div.flex-1,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell > div > div.flex-1.min-h-0.flex.flex-col {\n        background: transparent !important;\n      }\n\n      /* 顶栏：纯净宣纸白 + 锐利 2px 极黑漫画线；悬浮按钮触发 P5 招牌黑底白字+红影反白 */\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-shell > .shrink-0.flex.bg-sidebar,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-shell > .shrink-0.flex.bg-sidebar > .bg-sidebar {\n        background: rgba(235, 234, 228, 0.96) !important;\n        color: #101012 !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-shell > .shrink-0.flex.bg-sidebar {\n        border-bottom: 2px solid #0C0C0E !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-shell > .shrink-0.flex.bg-sidebar button {\n        color: #101012 !important;\n        border-radius: 2px !important;\n        font-weight: 600 !important;\n        letter-spacing: 0.03em;\n        transition: background 110ms ease, color 110ms ease, box-shadow 110ms ease !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-shell > .shrink-0.flex.bg-sidebar button:hover {\n        color: #FFFFFF !important;\n        background: #0C0C0E !important;\n        box-shadow: 2px 2px 0 #E60012 !important;\n      }\n\n      /* 左上角独立导航条（Logo / 折叠 / 返回 / 前进 / 搜索）：极黑书脊角标 + 纯白高对比图标 */\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell > .absolute.left-0.top-0 {\n        --foreground: #F4F3EE !important;\n        --color-foreground: #F4F3EE !important;\n        --secondary-foreground: #F4F3EE !important;\n        --color-secondary-foreground: #F4F3EE !important;\n        --muted-foreground: #C8C8D0 !important;\n        --color-muted-foreground: #C8C8D0 !important;\n        background: #0B0B0D !important;\n        color: #F4F3EE !important;\n        padding-right: 8px !important;\n        border-bottom-right-radius: 2px !important;\n        border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell > .absolute.left-0.top-0 button,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell > .absolute.left-0.top-0 a,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell > .absolute.left-0.top-0 svg {\n        color: #F4F3EE !important;\n        border-radius: 3px !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell > .absolute.left-0.top-0 button:hover,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell > .absolute.left-0.top-0 a:hover {\n        background: rgba(223, 27, 41, 0.24) !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell > .absolute.left-0.top-0 button:hover svg {\n        color: #FF3B4A !important;\n      }\n\n      /* 左侧边栏 & 设置页左侧栏：极简手记黑书脊（补齐全部 Tailwind v4 --color-* 变量，彻底杜绝黑底黑字） */\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col,\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar,\n      html[data-agy-suite-theme=\"crimson-ink\"] aside {\n        --background: #141418 !important;\n        --color-background: #141418 !important;\n        --onyx-raised: #18181D !important;\n        --card: #141418 !important;\n        --color-card: #141418 !important;\n        --foreground: #F4F3EE !important;\n        --color-foreground: #F4F3EE !important;\n        --sidebar-foreground: #F4F3EE !important;\n        --color-sidebar-foreground: #F4F3EE !important;\n        --muted-foreground: #A6A6B2 !important;\n        --color-muted-foreground: #A6A6B2 !important;\n        --secondary: rgba(255, 255, 255, 0.10) !important;\n        --color-secondary: rgba(255, 255, 255, 0.10) !important;\n        --secondary-foreground: #E6E6EE !important;\n        --color-secondary-foreground: #E6E6EE !important;\n        --accent-foreground: #FFFFFF !important;\n        --color-accent-foreground: #FFFFFF !important;\n        --border: rgba(255, 255, 255, 0.12) !important;\n        --color-border: rgba(255, 255, 255, 0.12) !important;\n        background: #0B0B0D !important;\n        color: #F4F3EE !important;\n        border-right: 2px solid #0C0C0E !important;\n      }\n\n      /* 侧栏与设置侧栏内所有文字/标题/图标强保障高对比亮色（防嵌套 span/div 继承暗色） */\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col button,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col a,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col span,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col p,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col h2,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col h3,\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar button,\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar a,\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar span,\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar p,\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar h2,\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar h3,\n      html[data-agy-suite-theme=\"crimson-ink\"] aside button,\n      html[data-agy-suite-theme=\"crimson-ink\"] aside a,\n      html[data-agy-suite-theme=\"crimson-ink\"] aside span,\n      html[data-agy-suite-theme=\"crimson-ink\"] aside p,\n      html[data-agy-suite-theme=\"crimson-ink\"] aside h2,\n      html[data-agy-suite-theme=\"crimson-ink\"] aside h3 {\n        color: #E8E8EE !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col .text-muted-foreground,\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar .text-muted-foreground,\n      html[data-agy-suite-theme=\"crimson-ink\"] aside .text-muted-foreground {\n        color: #A6A6B2 !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar button,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar a,\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar button,\n      html[data-agy-suite-theme=\"crimson-ink\"] aside button {\n        border-radius: 3px !important;\n      }\n      /* 侧栏分组标题：P5 潮流斜切小红杠装饰，弹窗内干净不叠加正文装饰 */\n      html[data-agy-suite-theme=\"crimson-ink\"] .bg-sidebar h2::before,\n      html[data-agy-suite-theme=\"crimson-ink\"] aside h2::before,\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] h2::before {\n        display: none !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar h2,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell aside h2 {\n        border-bottom: none !important;\n        padding-bottom: 0 !important;\n        letter-spacing: 0.08em !important;\n        font-weight: 700 !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar h2::before {\n        content: \"\" !important;\n        display: inline-block !important;\n        width: 3.5px !important;\n        height: 10px !important;\n        margin-right: 7px !important;\n        vertical-align: -1px !important;\n        background: #E60012 !important;\n        transform: skewX(-18deg) !important;\n        box-shadow: none !important;\n      }\n\n      /* 「+ 新建对话」主按钮：P5 斜切绯红实体印章块 + 白黑双层锐利剪纸感 */\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*=\"bg-background\"],\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*=\"bg-onyx-raised\"] {\n        background: #E60012 !important;\n        color: #FFFFFF !important;\n        border: 1.5px solid #FFFFFF !important;\n        border-radius: 2px !important;\n        transform: skewX(-7deg);\n        box-shadow: 4px 4px 0 rgba(255, 255, 255, 0.22) !important;\n        font-weight: 700 !important;\n        letter-spacing: 0.04em;\n        transition: transform 140ms ease, box-shadow 140ms ease, background 140ms ease !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*=\"bg-background\"]:hover,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*=\"bg-onyx-raised\"]:hover {\n        background: #FF1427 !important;\n        transform: skewX(-7deg) translate(-1px, -1px);\n        box-shadow: 5px 5px 0 #FFFFFF !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*=\"bg-background\"] > *,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*=\"bg-onyx-raised\"] > * {\n        transform: skewX(7deg);\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*=\"bg-background\"] *,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*=\"bg-onyx-raised\"] * {\n        color: #FFFFFF !important;\n      }\n\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar button:hover,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar a:hover,\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar button:hover,\n      html[data-agy-suite-theme=\"crimson-ink\"] aside button:hover {\n        background: rgba(255, 255, 255, 0.10) !important;\n      }\n\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar [aria-current=\"page\"],\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell .bg-sidebar [data-active=\"true\"],\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar [aria-current=\"page\"],\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"] .bg-sidebar [data-active=\"true\"],\n      html[data-agy-suite-theme=\"crimson-ink\"] aside [aria-current=\"page\"],\n      html[data-agy-suite-theme=\"crimson-ink\"] aside [data-active=\"true\"] {\n        background: linear-gradient(90deg, #E60012 0%, rgba(230, 0, 18, 0.30) 24%, rgba(230, 0, 18, 0.16) 100%) !important;\n        box-shadow: inset 4px 0 0 #E60012, inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -1px 0 rgba(255, 255, 255, 0.10) !important;\n        color: #FFFFFF !important;\n        font-weight: 650 !important;\n      }\n\n      /* 设置页等模态对话框：100% 实心宣纸白背景 + P5 粗黑框 + 硬核偏移黑影，彻底不透底不重影 */\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"],\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"alertdialog\"],\n      html[data-agy-suite-theme=\"crimson-ink\"] [aria-modal=\"true\"] {\n        background: #EBEAE4 !important;\n        color: #101012 !important;\n        border: 2px solid #0C0C0E !important;\n        border-radius: 3px !important;\n        box-shadow: 7px 7px 0 #E60012 !important;\n      }\n\n      /* 通用宣纸卡片：锐利棱角 + 1.5px 极黑实框 + 硬核实体偏移阴影 */\n      html[data-agy-suite-theme=\"crimson-ink\"] .surface-opaque:not(.border-menu-border):not(.agy-user-bubble):not([data-testid=\"user-message-bubble\"]):not([role=\"menu\"]):not(.agy-overlay):not([role=\"dialog\"]):not([role=\"listbox\"]),\n      html[data-agy-suite-theme=\"crimson-ink\"] .bg-card:not(.border-menu-border):not(.agy-user-bubble):not([data-testid=\"user-message-bubble\"]):not([role=\"menu\"]):not(.agy-overlay):not([role=\"dialog\"]):not([role=\"listbox\"]) {\n        background: #F5F4EE !important;\n        border: 1.5px solid #0C0C0E !important;\n        border-radius: 3px !important;\n        box-shadow: 3px 3px 0 rgba(12, 12, 14, 0.18) !important;\n      }\n\n      /* 用户消息气泡：P5 招牌对白框——极黑实体墨块 + 内白描边线 + 锐利 2px 棱角 + 硬核 P5 绯红偏移投影 */\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-user-bubble,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-user-bubble.bg-card,\n      html[data-agy-suite-theme=\"crimson-ink\"] [data-testid=\"user-message-bubble\"] {\n        --foreground: #F5F4EF !important;\n        --color-foreground: #F5F4EF !important;\n        --muted-foreground: #B8B8C2 !important;\n        background: #0C0C0E !important;\n        color: #F5F4EF !important;\n        border: 2px solid #0C0C0E !important;\n        border-radius: 2px !important;\n        box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.24), 5px 5px 0 #E60012 !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-user-bubble *,\n      html[data-agy-suite-theme=\"crimson-ink\"] [data-testid=\"user-message-bubble\"] * {\n        color: #F5F4EF !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-user-bubble [data-uri].inline-pill,\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-user-bubble [data-uri].inline-pill span,\n      html[data-agy-suite-theme=\"crimson-ink\"] [data-testid=\"user-message-bubble\"] [data-uri].inline-pill {\n        color: #FF6B77 !important;\n        background: rgba(230, 0, 18, 0.22) !important;\n        border-color: rgba(255, 107, 119, 0.62) !important;\n        border-radius: 2px !important;\n      }\n\n      /* P5 杂志潮流排版：H2 斜切绯红菱形标 + 粗黑底线；引用块绯红竖刀；行内代码黑底剪纸签；文件链接 P5 红影标签 */\n      html[data-agy-suite-theme=\"crimson-ink\"] h2 {\n        border-bottom: 1.5px solid #0C0C0E !important;\n        padding-bottom: 4px !important;\n        letter-spacing: 0.02em;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] h2::before {\n        content: \"\";\n        display: inline-block;\n        width: 8px;\n        height: 8px;\n        margin-right: 9px;\n        vertical-align: 1px;\n        background: #E60012;\n        transform: skewX(-16deg);\n        box-shadow: 2px 2px 0 #0C0C0E;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] blockquote {\n        border-left: 4px solid #E60012 !important;\n        background: rgba(12, 12, 14, 0.045) !important;\n        padding: 6px 12px !important;\n        border-radius: 0 !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] :not(pre) > code:not([class*=\"language-\"]) {\n        background: #101014 !important;\n        color: #F5F4EF !important;\n        border-radius: 2px !important;\n        padding: 1px 6px !important;\n        box-shadow: 2px 2px 0 rgba(230, 0, 18, 0.36) !important;\n        font-size: 0.88em !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] [data-uri].inline-pill,\n      html[data-agy-suite-theme=\"crimson-ink\"] .inline-pill[data-uri] {\n        border-radius: 2px !important;\n        border: 1.5px solid #0C0C0E !important;\n        background: #F5F4EE !important;\n        color: #D80011 !important;\n        box-shadow: 2px 2px 0 #E60012 !important;\n        font-weight: 700 !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] [data-uri].inline-pill:hover,\n      html[data-agy-suite-theme=\"crimson-ink\"] .inline-pill[data-uri]:hover {\n        background: #E60012 !important;\n        color: #FFFFFF !important;\n        border-color: #0C0C0E !important;\n        box-shadow: 2px 2px 0 #0C0C0E !important;\n      }\n\n      /* 输入框：P5 漫画硬核卡片——宣纸底 + 2px 粗黑框 + 硬核偏移黑影，聚焦瞬间切为 P5 绯红偏移硬影 */\n      html[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card {\n        background: #F5F4EE !important;\n        border: 2px solid #0C0C0E !important;\n        border-radius: 3px !important;\n        box-shadow: 5px 5px 0 #0C0C0E !important;\n        transition: box-shadow 140ms ease, border-color 140ms ease !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card:focus-within {\n        border-color: #0C0C0E !important;\n        box-shadow: 5px 5px 0 #E60012 !important;\n      }\n\n      /* 输入框下方上下文进度条：P5 极简数据条 + 硬核细黑框 */\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-composer-ctx-strip {\n        background: #F5F4EE !important;\n        border: 1.5px solid #0C0C0E !important;\n        border-radius: 2px !important;\n        box-shadow: 2px 2px 0 rgba(12, 12, 14, 0.25) !important;\n        padding: 4px 10px !important;\n        margin-top: 9px !important;\n      }\n\n      /* 代码块：极黑松烟墨匣 + 顶部 3px P5 绯红锋刃 + 硬核绯红偏移阴影 */\n      html[data-agy-suite-theme=\"crimson-ink\"] pre,\n      html[data-agy-suite-theme=\"crimson-ink\"] [data-code-block] {\n        --foreground: #F5F4EF !important;\n        --muted-foreground: #9A9AA6 !important;\n        background: #0C0C0E !important;\n        color: #F5F4EF !important;\n        border: 2px solid #0C0C0E !important;\n        border-top: 3px solid #E60012 !important;\n        border-radius: 2px !important;\n        box-shadow: 5px 5px 0 #E60012 !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] pre code {\n        color: #F5F4EF !important;\n        background: transparent !important;\n        box-shadow: none !important;\n      }\n\n      /* 下拉菜单：宣纸卡片 + 2px 极黑硬框 + P5 绯红偏移影 */\n      html[data-agy-suite-theme=\"crimson-ink\"] [role=\"menu\"],\n      html[data-agy-suite-theme=\"crimson-ink\"] [data-testid=\"title-menu-bar\"] .border-menu-border {\n        background: #F5F4EE !important;\n        border: 2px solid #0C0C0E !important;\n        border-radius: 3px !important;\n        box-shadow: 4px 4px 0 #E60012 !important;\n      }\n\n      /* 推理强度胶囊：P5 斜切风格 + 黑红撞色 */\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort {\n        border-radius: 2px !important;\n        border: 1.5px solid #0C0C0E !important;\n        box-shadow: 2px 2px 0 rgba(12, 12, 14, 0.22) !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort[data-level=\"extra-high\"] {\n        background: #0C0C0E !important;\n        color: #FFFFFF !important;\n        border-color: #0C0C0E !important;\n        box-shadow: 2px 2px 0 #E60012 !important;\n      }\n      html[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort[data-level=\"extra-high\"] .agy-ef-bar.on {\n        background: #FF2436 !important;\n      }\n    "}},"themeOrder":["midnight","warm-paper","warm-obsidian","frosted-ceramic","storm-glass","crimson-ink"],"fonts":{"system":{"id":"system","label":"系统清爽","sans":"\"PingFang SC\", \"Microsoft YaHei UI\", \"Segoe UI Variable\", system-ui, -apple-system, sans-serif","mono":"\"Google Sans Code\", \"Cascadia Code\", \"JetBrains Mono\", \"Consolas\", ui-monospace, monospace"},"sarasa":{"id":"sarasa","label":"更纱研发","sans":"\"Sarasa UI SC\", \"Sarasa Gothic SC\", \"Noto Sans CJK SC\", \"Source Han Sans SC\", \"Microsoft YaHei UI\", \"Segoe UI Variable\", sans-serif","mono":"\"JetBrains Mono\", \"Sarasa Mono SC\", \"Google Sans Code\", \"Cascadia Code\", Consolas, monospace"},"wenkai":{"id":"wenkai","label":"霞鹜书卷","sans":"\"LXGW WenKai Screen\", \"LXGW WenKai\", \"Noto Serif CJK SC\", \"PingFang SC\", \"Microsoft YaHei UI\", serif","mono":"\"JetBrains Mono\", \"Sarasa Mono SC\", \"Google Sans Code\", \"Cascadia Code\", Consolas, monospace"}},"radii":{"compact":{"id":"compact","label":"利落","sm":"6px","md":"8px","lg":"10px","xl":"14px"},"balanced":{"id":"balanced","label":"优雅","sm":"8px","md":"11px","lg":"14px","xl":"18px"},"soft":{"id":"soft","label":"柔和","sm":"10px","md":"14px","lg":"18px","xl":"22px"}},"scales":["95","100","105","110"],"opticalLevels":[{"id":"off","label":"关闭"},{"id":"soft","label":"柔光"},{"id":"immersive","label":"沉浸"}],"coreLayoutCss":{"midnight":"/* 全局层叠、圆角输入框与柔和侧栏基础修复（始终生效，不受光学档位关闭影响） */\nhtml[data-agy-suite-theme=\"midnight\"] .agy-shell > .shrink-0.flex.bg-sidebar,\nhtml[data-agy-suite-theme=\"midnight\"] div:has(> * > [data-testid=\"title-menu-bar\"]),\nhtml[data-agy-suite-theme=\"midnight\"] div:has(> [data-testid=\"title-menu-bar\"]) {\n  position: relative !important;\n  z-index: 90 !important;\n  overflow: visible !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] [data-testid=\"title-menu-bar\"] {\n  position: relative !important;\n  z-index: 91 !important;\n  overflow: visible !important;\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] [data-testid=\"title-menu-bar\"] .border-menu-border {\n  position: absolute !important;\n  top: 100% !important;\n  left: 0 !important;\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] [data-testid=\"title-menu-bar\"] .border-menu-border,\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"menu\"].bg-card,\nhtml[data-agy-suite-theme=\"midnight\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"midnight\"] .agy-overlay.bg-card,\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"listbox\"],\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"midnight\"] [aria-modal=\"true\"] {\n  background: rgba(12, 13, 17, 0.97) !important;\n  border: 1px solid rgba(255, 255, 255, 0.13) !important;\n  border-radius: 12px !important;\n  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.68) !important;\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"midnight\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"midnight\"] [data-radix-popper-content-wrapper] {\n  z-index: 200 !important;\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inset-shell {\n  position: relative;\n  z-index: 1;\n}\n\n/* 左侧会话栏：消除嵌套 .bg-sidebar 重复叠底与僵硬灰框（严禁命中顶栏下拉菜单 .border-menu-border 与 [role=\"menu\"]） */\nhtml[data-agy-suite-theme=\"midnight\"] .bg-sidebar .bg-sidebar:not(.border-menu-border):not([role=\"menu\"]) {\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] .bg-sidebar [data-testid=\"project-header\"],\nhtml[data-agy-suite-theme=\"midnight\"] .bg-sidebar a,\nhtml[data-agy-suite-theme=\"midnight\"] .bg-sidebar button {\n  border-radius: 10px !important;\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] .bg-sidebar .group\\/section-header {\n  border: none !important;\n  background: transparent !important;\n  box-shadow: none !important;\n  opacity: 0.78;\n  letter-spacing: 0.02em;\n}\n\n/* 圆角输入框外层 (.surface-composer-card)：彻底清除内层直角焦点框 */\nhtml[data-agy-suite-theme=\"midnight\"] .surface-composer-card {\n  border-radius: 20px !important;\n  border: 1px solid rgba(255, 255, 255, 0.13) !important;\n  transition: border-color 180ms ease, box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1) !important;\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] .surface-composer-card [contenteditable=\"true\"],\nhtml[data-agy-suite-theme=\"midnight\"] .surface-composer-card [contenteditable=\"true\"]:focus,\nhtml[data-agy-suite-theme=\"midnight\"] .surface-composer-card [contenteditable=\"true\"]:focus-visible,\nhtml[data-agy-suite-theme=\"midnight\"] .surface-composer-card div:has(> [contenteditable=\"true\"]),\nhtml[data-agy-suite-theme=\"midnight\"] .surface-composer-card textarea,\nhtml[data-agy-suite-theme=\"midnight\"] .surface-composer-card textarea:focus,\nhtml[data-agy-suite-theme=\"midnight\"] .surface-composer-card textarea:focus-visible {\n  outline: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] .surface-composer-card:focus-within {\n  border-color: rgba(228, 232, 240, 0.46) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 0 0 1px rgba(228, 232, 240, 0.46) !important;\n}\n\n/* 静默切换原生模型推理档位时短暂隐藏原生弹出菜单闪烁 */\nhtml.agy-silent-menu-pick [role=\"menu\"],\nhtml.agy-silent-menu-pick [data-radix-popper-content-wrapper] {\n  opacity: 0.001 !important;\n  pointer-events: none !important;\n}\n\n/* 输入框底栏内嵌：快捷光学推理强度胶囊 & 实时用量/缓存命中遥测条（全 5 套浅/深色主题统一强锁单行防折行） */\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-effort {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: center !important;\n  gap: 5px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-left: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid rgba(255, 255, 255, 0.14) !important;\n  background: rgba(255, 255, 255, 0.06) !important;\n  color: #F4F5F7 !important;\n  font-size: 11px !important;\n  font-weight: 600 !important;\n  line-height: 1 !important;\n  letter-spacing: 0.01em;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease, background 160ms ease, box-shadow 180ms ease;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-effort:hover {\n  border-color: #E6E8EE !important;\n  background: rgba(255, 255, 255, 0.08) !important;\n  transform: translateY(-0.5px);\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-effort[data-level=\"extra-high\"] {\n  border-color: rgba(168, 85, 247, 0.52) !important;\n  background: linear-gradient(135deg, rgba(124, 58, 237, 0.24), rgba(192, 132, 252, 0.14)) !important;\n  color: #F4F5F7 !important;\n  box-shadow: 0 0 12px rgba(147, 51, 234, 0.22);\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-effort[data-level=\"high\"] {\n  border-color: rgba(56, 189, 248, 0.45) !important;\n  background: linear-gradient(135deg, rgba(37, 99, 235, 0.22), rgba(56, 189, 248, 0.14)) !important;\n  color: #F4F5F7 !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-effort[data-level=\"medium\"] {\n  border-color: rgba(255, 255, 255, 0.13) !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-effort .agy-ef-bars {\n  display: inline-flex !important;\n  align-items: flex-end !important;\n  gap: 1.5px !important;\n  height: 10px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-effort .agy-ef-bar {\n  display: inline-block !important;\n  width: 2.5px !important;\n  border-radius: 99px !important;\n  background: currentColor;\n  opacity: 0.24;\n  transition: opacity 160ms ease, background 160ms ease;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-effort .agy-ef-bar.on {\n  opacity: 0.96;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-effort[data-level=\"extra-high\"] .agy-ef-bar.on { background: #C084FC !important; }\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-effort[data-level=\"high\"] .agy-ef-bar.on { background: #38BDF8 !important; }\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-effort[data-level=\"medium\"] .agy-ef-bar.on { background: #94A3B8 !important; }\n\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-telemetry {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  gap: 6px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-right: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid transparent !important;\n  background: transparent !important;\n  color: #9297A3 !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1 !important;\n  font-variant-numeric: tabular-nums;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 1 !important;\n  min-width: 0;\n  overflow: hidden;\n  transition: color 150ms ease, background 150ms ease, border-color 150ms ease;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-telemetry:hover {\n  color: #F4F5F7 !important;\n  background: rgba(255, 255, 255, 0.06) !important;\n  border-color: rgba(255, 255, 255, 0.14) !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-telemetry > span {\n  display: inline-flex !important;\n  align-items: center !important;\n  white-space: nowrap !important;\n  flex-shrink: 0;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-telemetry .agy-tel-dot {\n  opacity: 0.45;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-telemetry .agy-tel-cache strong {\n  color: #B6E3C6 !important;\n  font-weight: 650 !important;\n  margin-left: 2px;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-inline-telemetry .agy-tel-ring {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  color: #F4F5F7 !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 960px) {\n  html[data-agy-suite-theme=\"midnight\"] .agy-inline-telemetry .agy-tel-tps,\n  html[data-agy-suite-theme=\"midnight\"] .agy-inline-telemetry .agy-tel-sep1 { display: none !important; }\n}\n\n/* 输入框正下方：极简通透上下文窗口占用百分比与三段微光进度条（浅/深色自适应） */\nhtml[data-agy-suite-theme=\"midnight\"] .agy-composer-ctx-strip {\n  display: flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: space-between !important;\n  gap: 10px !important;\n  width: 100% !important;\n  margin-top: 6px !important;\n  padding: 3px 10px !important;\n  border-radius: 999px !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1.2 !important;\n  font-variant-numeric: tabular-nums;\n  color: #9297A3 !important;\n  cursor: pointer;\n  user-select: none;\n  box-sizing: border-box !important;\n  transition: color 150ms ease, background 150ms ease;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-composer-ctx-strip:hover {\n  color: #F4F5F7 !important;\n  background: rgba(255, 255, 255, 0.06) !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-ctx-left {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-ctx-dot {\n  display: inline-block !important;\n  width: 6px !important;\n  height: 6px !important;\n  border-radius: 99px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-ctx-pct {\n  color: #F4F5F7 !important;\n  font-weight: 700 !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-ctx-bar {\n  display: flex !important;\n  flex: 1 1 auto !important;\n  min-width: 64px !important;\n  height: 4.5px !important;\n  border-radius: 999px !important;\n  background: rgba(255, 255, 255, 0.11) !important;\n  overflow: hidden !important;\n  gap: 1px !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-ctx-seg {\n  display: block !important;\n  height: 100% !important;\n  transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1);\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-ctx-right {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-ctx-right strong {\n  color: #B6E3C6 !important;\n  font-weight: 650 !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] .agy-ctx-warn {\n  color: #E8A2AA !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 780px) {\n  html[data-agy-suite-theme=\"midnight\"] .agy-ctx-right { display: none !important; }\n}\n\n/* 可点击文件链接胶囊（[data-uri] / .inline-pill）：用主题强调链接色 + 同色微透底框，与正文及普通行内代码清晰区分 */\nhtml[data-agy-suite-theme=\"midnight\"] [data-uri].inline-pill,\nhtml[data-agy-suite-theme=\"midnight\"] .inline-pill[data-uri],\nhtml[data-agy-suite-theme=\"midnight\"] a[href^=\"file://\"] {\n  color: #7DD3FC !important;\n  background: color-mix(in srgb, #7DD3FC 13%, transparent) !important;\n  border: 1px solid color-mix(in srgb, #7DD3FC 32%, transparent) !important;\n  border-radius: 6px !important;\n  padding: 0 5px !important;\n  transition: background 140ms ease, border-color 140ms ease, color 140ms ease !important;\n}\nhtml[data-agy-suite-theme=\"midnight\"] [data-uri].inline-pill:hover,\nhtml[data-agy-suite-theme=\"midnight\"] .inline-pill[data-uri]:hover,\nhtml[data-agy-suite-theme=\"midnight\"] a[href^=\"file://\"]:hover {\n  background: color-mix(in srgb, #7DD3FC 22%, transparent) !important;\n  border-color: color-mix(in srgb, #7DD3FC 54%, transparent) !important;\n}","warm-paper":"/* 全局层叠、圆角输入框与柔和侧栏基础修复（始终生效，不受光学档位关闭影响） */\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-shell > .shrink-0.flex.bg-sidebar,\nhtml[data-agy-suite-theme=\"warm-paper\"] div:has(> * > [data-testid=\"title-menu-bar\"]),\nhtml[data-agy-suite-theme=\"warm-paper\"] div:has(> [data-testid=\"title-menu-bar\"]) {\n  position: relative !important;\n  z-index: 90 !important;\n  overflow: visible !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] [data-testid=\"title-menu-bar\"] {\n  position: relative !important;\n  z-index: 91 !important;\n  overflow: visible !important;\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] [data-testid=\"title-menu-bar\"] .border-menu-border {\n  position: absolute !important;\n  top: 100% !important;\n  left: 0 !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] [data-testid=\"title-menu-bar\"] .border-menu-border,\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"menu\"].bg-card,\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-overlay.bg-card,\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"listbox\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] [aria-modal=\"true\"] {\n  background: #FBF8F2 !important;\n  border: 1px solid rgba(72, 61, 44, 0.13) !important;\n  border-radius: 12px !important;\n  box-shadow: 0 10px 26px rgba(68, 56, 38, 0.11) !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"warm-paper\"] [data-radix-popper-content-wrapper] {\n  z-index: 200 !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inset-shell {\n  position: relative;\n  z-index: 1;\n}\n\n/* 左侧会话栏：消除嵌套 .bg-sidebar 重复叠底与僵硬灰框（严禁命中顶栏下拉菜单 .border-menu-border 与 [role=\"menu\"]） */\nhtml[data-agy-suite-theme=\"warm-paper\"] .bg-sidebar .bg-sidebar:not(.border-menu-border):not([role=\"menu\"]) {\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] .bg-sidebar [data-testid=\"project-header\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] .bg-sidebar a,\nhtml[data-agy-suite-theme=\"warm-paper\"] .bg-sidebar button {\n  border-radius: 10px !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] .bg-sidebar .group\\/section-header {\n  border: none !important;\n  background: transparent !important;\n  box-shadow: none !important;\n  opacity: 0.78;\n  letter-spacing: 0.02em;\n}\n\n/* 圆角输入框外层 (.surface-composer-card)：彻底清除内层直角焦点框 */\nhtml[data-agy-suite-theme=\"warm-paper\"] .surface-composer-card {\n  border-radius: 20px !important;\n  border: 1px solid rgba(72, 61, 44, 0.13) !important;\n  transition: border-color 180ms ease, box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1) !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] .surface-composer-card [contenteditable=\"true\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] .surface-composer-card [contenteditable=\"true\"]:focus,\nhtml[data-agy-suite-theme=\"warm-paper\"] .surface-composer-card [contenteditable=\"true\"]:focus-visible,\nhtml[data-agy-suite-theme=\"warm-paper\"] .surface-composer-card div:has(> [contenteditable=\"true\"]),\nhtml[data-agy-suite-theme=\"warm-paper\"] .surface-composer-card textarea,\nhtml[data-agy-suite-theme=\"warm-paper\"] .surface-composer-card textarea:focus,\nhtml[data-agy-suite-theme=\"warm-paper\"] .surface-composer-card textarea:focus-visible {\n  outline: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] .surface-composer-card:focus-within {\n  border-color: rgba(84, 115, 106, 0.42) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 253, 248, 0.85), 0 0 0 1px rgba(84, 115, 106, 0.42) !important;\n}\n\n/* 静默切换原生模型推理档位时短暂隐藏原生弹出菜单闪烁 */\nhtml.agy-silent-menu-pick [role=\"menu\"],\nhtml.agy-silent-menu-pick [data-radix-popper-content-wrapper] {\n  opacity: 0.001 !important;\n  pointer-events: none !important;\n}\n\n/* 输入框底栏内嵌：快捷光学推理强度胶囊 & 实时用量/缓存命中遥测条（全 5 套浅/深色主题统一强锁单行防折行） */\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-effort {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: center !important;\n  gap: 5px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-left: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid rgba(92, 80, 62, 0.12) !important;\n  background: rgba(65, 56, 42, 0.048) !important;\n  color: #2F2C27 !important;\n  font-size: 11px !important;\n  font-weight: 600 !important;\n  line-height: 1 !important;\n  letter-spacing: 0.01em;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease, background 160ms ease, box-shadow 180ms ease;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-effort:hover {\n  border-color: #54736A !important;\n  background: rgba(72, 61, 44, 0.075) !important;\n  transform: translateY(-0.5px);\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-effort[data-level=\"extra-high\"] {\n  border-color: rgba(109, 40, 217, 0.36) !important;\n  background: linear-gradient(135deg, rgba(109, 40, 217, 0.12), rgba(147, 51, 234, 0.08)) !important;\n  color: #5B21B6 !important;\n  box-shadow: 0 0 12px rgba(147, 51, 234, 0.12);\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-effort[data-level=\"high\"] {\n  border-color: rgba(2, 132, 199, 0.34) !important;\n  background: linear-gradient(135deg, rgba(2, 132, 199, 0.11), rgba(14, 165, 233, 0.07)) !important;\n  color: #075985 !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-effort[data-level=\"medium\"] {\n  border-color: rgba(72, 61, 44, 0.13) !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-effort .agy-ef-bars {\n  display: inline-flex !important;\n  align-items: flex-end !important;\n  gap: 1.5px !important;\n  height: 10px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-effort .agy-ef-bar {\n  display: inline-block !important;\n  width: 2.5px !important;\n  border-radius: 99px !important;\n  background: currentColor;\n  opacity: 0.24;\n  transition: opacity 160ms ease, background 160ms ease;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-effort .agy-ef-bar.on {\n  opacity: 0.96;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-effort[data-level=\"extra-high\"] .agy-ef-bar.on { background: #6D28D9 !important; }\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-effort[data-level=\"high\"] .agy-ef-bar.on { background: #0369A1 !important; }\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-effort[data-level=\"medium\"] .agy-ef-bar.on { background: #475569 !important; }\n\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-telemetry {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  gap: 6px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-right: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid transparent !important;\n  background: transparent !important;\n  color: #736C61 !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1 !important;\n  font-variant-numeric: tabular-nums;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 1 !important;\n  min-width: 0;\n  overflow: hidden;\n  transition: color 150ms ease, background 150ms ease, border-color 150ms ease;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-telemetry:hover {\n  color: #2F2C27 !important;\n  background: rgba(65, 56, 42, 0.048) !important;\n  border-color: rgba(92, 80, 62, 0.12) !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-telemetry > span {\n  display: inline-flex !important;\n  align-items: center !important;\n  white-space: nowrap !important;\n  flex-shrink: 0;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-telemetry .agy-tel-dot {\n  opacity: 0.45;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-telemetry .agy-tel-cache strong {\n  color: #4F775C !important;\n  font-weight: 650 !important;\n  margin-left: 2px;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-inline-telemetry .agy-tel-ring {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  color: #2F2C27 !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 960px) {\n  html[data-agy-suite-theme=\"warm-paper\"] .agy-inline-telemetry .agy-tel-tps,\n  html[data-agy-suite-theme=\"warm-paper\"] .agy-inline-telemetry .agy-tel-sep1 { display: none !important; }\n}\n\n/* 输入框正下方：极简通透上下文窗口占用百分比与三段微光进度条（浅/深色自适应） */\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-composer-ctx-strip {\n  display: flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: space-between !important;\n  gap: 10px !important;\n  width: 100% !important;\n  margin-top: 6px !important;\n  padding: 3px 10px !important;\n  border-radius: 999px !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1.2 !important;\n  font-variant-numeric: tabular-nums;\n  color: #736C61 !important;\n  cursor: pointer;\n  user-select: none;\n  box-sizing: border-box !important;\n  transition: color 150ms ease, background 150ms ease;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-composer-ctx-strip:hover {\n  color: #2F2C27 !important;\n  background: rgba(65, 56, 42, 0.048) !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-ctx-left {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-ctx-dot {\n  display: inline-block !important;\n  width: 6px !important;\n  height: 6px !important;\n  border-radius: 99px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-ctx-pct {\n  color: #2F2C27 !important;\n  font-weight: 700 !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-ctx-bar {\n  display: flex !important;\n  flex: 1 1 auto !important;\n  min-width: 64px !important;\n  height: 4.5px !important;\n  border-radius: 999px !important;\n  background: rgba(24, 28, 36, 0.10) !important;\n  overflow: hidden !important;\n  gap: 1px !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-ctx-seg {\n  display: block !important;\n  height: 100% !important;\n  transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1);\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-ctx-right {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-ctx-right strong {\n  color: #4F775C !important;\n  font-weight: 650 !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-ctx-warn {\n  color: #B5524C !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 780px) {\n  html[data-agy-suite-theme=\"warm-paper\"] .agy-ctx-right { display: none !important; }\n}\n\n/* 可点击文件链接胶囊（[data-uri] / .inline-pill）：用主题强调链接色 + 同色微透底框，与正文及普通行内代码清晰区分 */\nhtml[data-agy-suite-theme=\"warm-paper\"] [data-uri].inline-pill,\nhtml[data-agy-suite-theme=\"warm-paper\"] .inline-pill[data-uri],\nhtml[data-agy-suite-theme=\"warm-paper\"] a[href^=\"file://\"] {\n  color: #19766A !important;\n  background: color-mix(in srgb, #19766A 10%, transparent) !important;\n  border: 1px solid color-mix(in srgb, #19766A 30%, transparent) !important;\n  border-radius: 6px !important;\n  padding: 0 5px !important;\n  transition: background 140ms ease, border-color 140ms ease, color 140ms ease !important;\n}\nhtml[data-agy-suite-theme=\"warm-paper\"] [data-uri].inline-pill:hover,\nhtml[data-agy-suite-theme=\"warm-paper\"] .inline-pill[data-uri]:hover,\nhtml[data-agy-suite-theme=\"warm-paper\"] a[href^=\"file://\"]:hover {\n  background: color-mix(in srgb, #19766A 18%, transparent) !important;\n  border-color: color-mix(in srgb, #19766A 54%, transparent) !important;\n}","warm-obsidian":"/* 全局层叠、圆角输入框与柔和侧栏基础修复（始终生效，不受光学档位关闭影响） */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-shell > .shrink-0.flex.bg-sidebar,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] div:has(> * > [data-testid=\"title-menu-bar\"]),\nhtml[data-agy-suite-theme=\"warm-obsidian\"] div:has(> [data-testid=\"title-menu-bar\"]) {\n  position: relative !important;\n  z-index: 90 !important;\n  overflow: visible !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [data-testid=\"title-menu-bar\"] {\n  position: relative !important;\n  z-index: 91 !important;\n  overflow: visible !important;\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [data-testid=\"title-menu-bar\"] .border-menu-border {\n  position: absolute !important;\n  top: 100% !important;\n  left: 0 !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [data-testid=\"title-menu-bar\"] .border-menu-border,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"menu\"].bg-card,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-overlay.bg-card,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"listbox\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [aria-modal=\"true\"] {\n  background: #24211D !important;\n  border: 1px solid rgba(234, 227, 214, 0.11) !important;\n  border-radius: 12px !important;\n  box-shadow: 0 12px 32px rgba(6, 5, 4, 0.52) !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [data-radix-popper-content-wrapper] {\n  z-index: 200 !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inset-shell {\n  position: relative;\n  z-index: 1;\n}\n\n/* 左侧会话栏：消除嵌套 .bg-sidebar 重复叠底与僵硬灰框（严禁命中顶栏下拉菜单 .border-menu-border 与 [role=\"menu\"]） */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .bg-sidebar .bg-sidebar:not(.border-menu-border):not([role=\"menu\"]) {\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .bg-sidebar [data-testid=\"project-header\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .bg-sidebar a,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .bg-sidebar button {\n  border-radius: 10px !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .bg-sidebar .group\\/section-header {\n  border: none !important;\n  background: transparent !important;\n  box-shadow: none !important;\n  opacity: 0.78;\n  letter-spacing: 0.02em;\n}\n\n/* 圆角输入框外层 (.surface-composer-card)：彻底清除内层直角焦点框 */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .surface-composer-card {\n  border-radius: 20px !important;\n  border: 1px solid rgba(234, 227, 214, 0.11) !important;\n  transition: border-color 180ms ease, box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1) !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .surface-composer-card [contenteditable=\"true\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .surface-composer-card [contenteditable=\"true\"]:focus,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .surface-composer-card [contenteditable=\"true\"]:focus-visible,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .surface-composer-card div:has(> [contenteditable=\"true\"]),\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .surface-composer-card textarea,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .surface-composer-card textarea:focus,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .surface-composer-card textarea:focus-visible {\n  outline: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .surface-composer-card:focus-within {\n  border-color: rgba(212, 149, 106, 0.48) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 245, 230, 0.05), 0 0 0 1px rgba(212, 149, 106, 0.48) !important;\n}\n\n/* 静默切换原生模型推理档位时短暂隐藏原生弹出菜单闪烁 */\nhtml.agy-silent-menu-pick [role=\"menu\"],\nhtml.agy-silent-menu-pick [data-radix-popper-content-wrapper] {\n  opacity: 0.001 !important;\n  pointer-events: none !important;\n}\n\n/* 输入框底栏内嵌：快捷光学推理强度胶囊 & 实时用量/缓存命中遥测条（全 5 套浅/深色主题统一强锁单行防折行） */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-effort {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: center !important;\n  gap: 5px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-left: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid rgba(212, 149, 106, 0.14) !important;\n  background: rgba(234, 227, 214, 0.055) !important;\n  color: #EAE3D6 !important;\n  font-size: 11px !important;\n  font-weight: 600 !important;\n  line-height: 1 !important;\n  letter-spacing: 0.01em;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease, background 160ms ease, box-shadow 180ms ease;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-effort:hover {\n  border-color: #D4956A !important;\n  background: rgba(234, 227, 214, 0.08) !important;\n  transform: translateY(-0.5px);\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-effort[data-level=\"extra-high\"] {\n  border-color: rgba(168, 85, 247, 0.52) !important;\n  background: linear-gradient(135deg, rgba(124, 58, 237, 0.24), rgba(192, 132, 252, 0.14)) !important;\n  color: #EAE3D6 !important;\n  box-shadow: 0 0 12px rgba(147, 51, 234, 0.22);\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-effort[data-level=\"high\"] {\n  border-color: rgba(56, 189, 248, 0.45) !important;\n  background: linear-gradient(135deg, rgba(37, 99, 235, 0.22), rgba(56, 189, 248, 0.14)) !important;\n  color: #EAE3D6 !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-effort[data-level=\"medium\"] {\n  border-color: rgba(234, 227, 214, 0.11) !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-effort .agy-ef-bars {\n  display: inline-flex !important;\n  align-items: flex-end !important;\n  gap: 1.5px !important;\n  height: 10px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-effort .agy-ef-bar {\n  display: inline-block !important;\n  width: 2.5px !important;\n  border-radius: 99px !important;\n  background: currentColor;\n  opacity: 0.24;\n  transition: opacity 160ms ease, background 160ms ease;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-effort .agy-ef-bar.on {\n  opacity: 0.96;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-effort[data-level=\"extra-high\"] .agy-ef-bar.on { background: #C084FC !important; }\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-effort[data-level=\"high\"] .agy-ef-bar.on { background: #38BDF8 !important; }\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-effort[data-level=\"medium\"] .agy-ef-bar.on { background: #94A3B8 !important; }\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-telemetry {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  gap: 6px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-right: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid transparent !important;\n  background: transparent !important;\n  color: #9E9587 !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1 !important;\n  font-variant-numeric: tabular-nums;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 1 !important;\n  min-width: 0;\n  overflow: hidden;\n  transition: color 150ms ease, background 150ms ease, border-color 150ms ease;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-telemetry:hover {\n  color: #EAE3D6 !important;\n  background: rgba(234, 227, 214, 0.055) !important;\n  border-color: rgba(212, 149, 106, 0.14) !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-telemetry > span {\n  display: inline-flex !important;\n  align-items: center !important;\n  white-space: nowrap !important;\n  flex-shrink: 0;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-telemetry .agy-tel-dot {\n  opacity: 0.45;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-telemetry .agy-tel-cache strong {\n  color: #8FA893 !important;\n  font-weight: 650 !important;\n  margin-left: 2px;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-telemetry .agy-tel-ring {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  color: #EAE3D6 !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 960px) {\n  html[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-telemetry .agy-tel-tps,\n  html[data-agy-suite-theme=\"warm-obsidian\"] .agy-inline-telemetry .agy-tel-sep1 { display: none !important; }\n}\n\n/* 输入框正下方：极简通透上下文窗口占用百分比与三段微光进度条（浅/深色自适应） */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-composer-ctx-strip {\n  display: flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: space-between !important;\n  gap: 10px !important;\n  width: 100% !important;\n  margin-top: 6px !important;\n  padding: 3px 10px !important;\n  border-radius: 999px !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1.2 !important;\n  font-variant-numeric: tabular-nums;\n  color: #9E9587 !important;\n  cursor: pointer;\n  user-select: none;\n  box-sizing: border-box !important;\n  transition: color 150ms ease, background 150ms ease;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-composer-ctx-strip:hover {\n  color: #EAE3D6 !important;\n  background: rgba(234, 227, 214, 0.055) !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-ctx-left {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-ctx-dot {\n  display: inline-block !important;\n  width: 6px !important;\n  height: 6px !important;\n  border-radius: 99px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-ctx-pct {\n  color: #EAE3D6 !important;\n  font-weight: 700 !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-ctx-bar {\n  display: flex !important;\n  flex: 1 1 auto !important;\n  min-width: 64px !important;\n  height: 4.5px !important;\n  border-radius: 999px !important;\n  background: rgba(255, 255, 255, 0.11) !important;\n  overflow: hidden !important;\n  gap: 1px !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-ctx-seg {\n  display: block !important;\n  height: 100% !important;\n  transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1);\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-ctx-right {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-ctx-right strong {\n  color: #8FA893 !important;\n  font-weight: 650 !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-ctx-warn {\n  color: #D9776C !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 780px) {\n  html[data-agy-suite-theme=\"warm-obsidian\"] .agy-ctx-right { display: none !important; }\n}\n\n/* 可点击文件链接胶囊（[data-uri] / .inline-pill）：用主题强调链接色 + 同色微透底框，与正文及普通行内代码清晰区分 */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [data-uri].inline-pill,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .inline-pill[data-uri],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] a[href^=\"file://\"] {\n  color: #E2B086 !important;\n  background: color-mix(in srgb, #E2B086 13%, transparent) !important;\n  border: 1px solid color-mix(in srgb, #E2B086 32%, transparent) !important;\n  border-radius: 6px !important;\n  padding: 0 5px !important;\n  transition: background 140ms ease, border-color 140ms ease, color 140ms ease !important;\n}\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [data-uri].inline-pill:hover,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .inline-pill[data-uri]:hover,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] a[href^=\"file://\"]:hover {\n  background: color-mix(in srgb, #E2B086 22%, transparent) !important;\n  border-color: color-mix(in srgb, #E2B086 54%, transparent) !important;\n}","frosted-ceramic":"/* 全局层叠、圆角输入框与柔和侧栏基础修复（始终生效，不受光学档位关闭影响） */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-shell > .shrink-0.flex.bg-sidebar,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] div:has(> * > [data-testid=\"title-menu-bar\"]),\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] div:has(> [data-testid=\"title-menu-bar\"]) {\n  position: relative !important;\n  z-index: 90 !important;\n  overflow: visible !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [data-testid=\"title-menu-bar\"] {\n  position: relative !important;\n  z-index: 91 !important;\n  overflow: visible !important;\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [data-testid=\"title-menu-bar\"] .border-menu-border {\n  position: absolute !important;\n  top: 100% !important;\n  left: 0 !important;\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [data-testid=\"title-menu-bar\"] .border-menu-border,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"menu\"].bg-card,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-overlay.bg-card,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"listbox\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [aria-modal=\"true\"] {\n  background: #FFFFFF !important;\n  border: 1px solid rgba(24, 28, 36, 0.095) !important;\n  border-radius: 12px !important;\n  box-shadow: 0 12px 28px rgba(24, 28, 36, 0.10) !important;\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [data-radix-popper-content-wrapper] {\n  z-index: 200 !important;\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inset-shell {\n  position: relative;\n  z-index: 1;\n}\n\n/* 左侧会话栏：消除嵌套 .bg-sidebar 重复叠底与僵硬灰框（严禁命中顶栏下拉菜单 .border-menu-border 与 [role=\"menu\"]） */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .bg-sidebar .bg-sidebar:not(.border-menu-border):not([role=\"menu\"]) {\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .bg-sidebar [data-testid=\"project-header\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .bg-sidebar a,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .bg-sidebar button {\n  border-radius: 10px !important;\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .bg-sidebar .group\\/section-header {\n  border: none !important;\n  background: transparent !important;\n  box-shadow: none !important;\n  opacity: 0.78;\n  letter-spacing: 0.02em;\n}\n\n/* 圆角输入框外层 (.surface-composer-card)：彻底清除内层直角焦点框 */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .surface-composer-card {\n  border-radius: 20px !important;\n  border: 1px solid rgba(24, 28, 36, 0.095) !important;\n  transition: border-color 180ms ease, box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1) !important;\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .surface-composer-card [contenteditable=\"true\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .surface-composer-card [contenteditable=\"true\"]:focus,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .surface-composer-card [contenteditable=\"true\"]:focus-visible,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .surface-composer-card div:has(> [contenteditable=\"true\"]),\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .surface-composer-card textarea,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .surface-composer-card textarea:focus,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .surface-composer-card textarea:focus-visible {\n  outline: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .surface-composer-card:focus-within {\n  border-color: rgba(79, 109, 245, 0.44) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 0 0 1px rgba(79, 109, 245, 0.44) !important;\n}\n\n/* 静默切换原生模型推理档位时短暂隐藏原生弹出菜单闪烁 */\nhtml.agy-silent-menu-pick [role=\"menu\"],\nhtml.agy-silent-menu-pick [data-radix-popper-content-wrapper] {\n  opacity: 0.001 !important;\n  pointer-events: none !important;\n}\n\n/* 输入框底栏内嵌：快捷光学推理强度胶囊 & 实时用量/缓存命中遥测条（全 5 套浅/深色主题统一强锁单行防折行） */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-effort {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: center !important;\n  gap: 5px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-left: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid rgba(79, 109, 245, 0.12) !important;\n  background: rgba(24, 28, 36, 0.042) !important;\n  color: #181C24 !important;\n  font-size: 11px !important;\n  font-weight: 600 !important;\n  line-height: 1 !important;\n  letter-spacing: 0.01em;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease, background 160ms ease, box-shadow 180ms ease;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-effort:hover {\n  border-color: #4F6DF5 !important;\n  background: rgba(24, 28, 36, 0.055) !important;\n  transform: translateY(-0.5px);\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-effort[data-level=\"extra-high\"] {\n  border-color: rgba(109, 40, 217, 0.36) !important;\n  background: linear-gradient(135deg, rgba(109, 40, 217, 0.12), rgba(147, 51, 234, 0.08)) !important;\n  color: #5B21B6 !important;\n  box-shadow: 0 0 12px rgba(147, 51, 234, 0.12);\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-effort[data-level=\"high\"] {\n  border-color: rgba(2, 132, 199, 0.34) !important;\n  background: linear-gradient(135deg, rgba(2, 132, 199, 0.11), rgba(14, 165, 233, 0.07)) !important;\n  color: #075985 !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-effort[data-level=\"medium\"] {\n  border-color: rgba(24, 28, 36, 0.095) !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-effort .agy-ef-bars {\n  display: inline-flex !important;\n  align-items: flex-end !important;\n  gap: 1.5px !important;\n  height: 10px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-effort .agy-ef-bar {\n  display: inline-block !important;\n  width: 2.5px !important;\n  border-radius: 99px !important;\n  background: currentColor;\n  opacity: 0.24;\n  transition: opacity 160ms ease, background 160ms ease;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-effort .agy-ef-bar.on {\n  opacity: 0.96;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-effort[data-level=\"extra-high\"] .agy-ef-bar.on { background: #6D28D9 !important; }\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-effort[data-level=\"high\"] .agy-ef-bar.on { background: #0369A1 !important; }\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-effort[data-level=\"medium\"] .agy-ef-bar.on { background: #475569 !important; }\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-telemetry {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  gap: 6px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-right: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid transparent !important;\n  background: transparent !important;\n  color: #647084 !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1 !important;\n  font-variant-numeric: tabular-nums;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 1 !important;\n  min-width: 0;\n  overflow: hidden;\n  transition: color 150ms ease, background 150ms ease, border-color 150ms ease;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-telemetry:hover {\n  color: #181C24 !important;\n  background: rgba(24, 28, 36, 0.042) !important;\n  border-color: rgba(79, 109, 245, 0.12) !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-telemetry > span {\n  display: inline-flex !important;\n  align-items: center !important;\n  white-space: nowrap !important;\n  flex-shrink: 0;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-telemetry .agy-tel-dot {\n  opacity: 0.45;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-telemetry .agy-tel-cache strong {\n  color: #16A368 !important;\n  font-weight: 650 !important;\n  margin-left: 2px;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-telemetry .agy-tel-ring {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  color: #181C24 !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 960px) {\n  html[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-telemetry .agy-tel-tps,\n  html[data-agy-suite-theme=\"frosted-ceramic\"] .agy-inline-telemetry .agy-tel-sep1 { display: none !important; }\n}\n\n/* 输入框正下方：极简通透上下文窗口占用百分比与三段微光进度条（浅/深色自适应） */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-composer-ctx-strip {\n  display: flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: space-between !important;\n  gap: 10px !important;\n  width: 100% !important;\n  margin-top: 6px !important;\n  padding: 3px 10px !important;\n  border-radius: 999px !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1.2 !important;\n  font-variant-numeric: tabular-nums;\n  color: #647084 !important;\n  cursor: pointer;\n  user-select: none;\n  box-sizing: border-box !important;\n  transition: color 150ms ease, background 150ms ease;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-composer-ctx-strip:hover {\n  color: #181C24 !important;\n  background: rgba(24, 28, 36, 0.042) !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-ctx-left {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-ctx-dot {\n  display: inline-block !important;\n  width: 6px !important;\n  height: 6px !important;\n  border-radius: 99px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-ctx-pct {\n  color: #181C24 !important;\n  font-weight: 700 !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-ctx-bar {\n  display: flex !important;\n  flex: 1 1 auto !important;\n  min-width: 64px !important;\n  height: 4.5px !important;\n  border-radius: 999px !important;\n  background: rgba(24, 28, 36, 0.10) !important;\n  overflow: hidden !important;\n  gap: 1px !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-ctx-seg {\n  display: block !important;\n  height: 100% !important;\n  transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1);\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-ctx-right {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-ctx-right strong {\n  color: #16A368 !important;\n  font-weight: 650 !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-ctx-warn {\n  color: #DC4C64 !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 780px) {\n  html[data-agy-suite-theme=\"frosted-ceramic\"] .agy-ctx-right { display: none !important; }\n}\n\n/* 可点击文件链接胶囊（[data-uri] / .inline-pill）：用主题强调链接色 + 同色微透底框，与正文及普通行内代码清晰区分 */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [data-uri].inline-pill,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .inline-pill[data-uri],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] a[href^=\"file://\"] {\n  color: #4360E8 !important;\n  background: color-mix(in srgb, #4360E8 10%, transparent) !important;\n  border: 1px solid color-mix(in srgb, #4360E8 30%, transparent) !important;\n  border-radius: 6px !important;\n  padding: 0 5px !important;\n  transition: background 140ms ease, border-color 140ms ease, color 140ms ease !important;\n}\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [data-uri].inline-pill:hover,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .inline-pill[data-uri]:hover,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] a[href^=\"file://\"]:hover {\n  background: color-mix(in srgb, #4360E8 18%, transparent) !important;\n  border-color: color-mix(in srgb, #4360E8 54%, transparent) !important;\n}","storm-glass":"/* 全局层叠、圆角输入框与柔和侧栏基础修复（始终生效，不受光学档位关闭影响） */\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-shell > .shrink-0.flex.bg-sidebar,\nhtml[data-agy-suite-theme=\"storm-glass\"] div:has(> * > [data-testid=\"title-menu-bar\"]),\nhtml[data-agy-suite-theme=\"storm-glass\"] div:has(> [data-testid=\"title-menu-bar\"]) {\n  position: relative !important;\n  z-index: 90 !important;\n  overflow: visible !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] [data-testid=\"title-menu-bar\"] {\n  position: relative !important;\n  z-index: 91 !important;\n  overflow: visible !important;\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] [data-testid=\"title-menu-bar\"] .border-menu-border {\n  position: absolute !important;\n  top: 100% !important;\n  left: 0 !important;\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] [data-testid=\"title-menu-bar\"] .border-menu-border,\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"menu\"].bg-card,\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-overlay.bg-card,\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"listbox\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] [aria-modal=\"true\"] {\n  background: rgba(14, 22, 32, 0.96) !important;\n  border: 1px solid rgba(255, 255, 255, 0.16) !important;\n  border-radius: 12px !important;\n  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.30) !important;\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"storm-glass\"] [data-radix-popper-content-wrapper] {\n  z-index: 200 !important;\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inset-shell {\n  position: relative;\n  z-index: 1;\n}\n\n/* 左侧会话栏：消除嵌套 .bg-sidebar 重复叠底与僵硬灰框（严禁命中顶栏下拉菜单 .border-menu-border 与 [role=\"menu\"]） */\nhtml[data-agy-suite-theme=\"storm-glass\"] .bg-sidebar .bg-sidebar:not(.border-menu-border):not([role=\"menu\"]) {\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] .bg-sidebar [data-testid=\"project-header\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] .bg-sidebar a,\nhtml[data-agy-suite-theme=\"storm-glass\"] .bg-sidebar button {\n  border-radius: 10px !important;\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] .bg-sidebar .group\\/section-header {\n  border: none !important;\n  background: transparent !important;\n  box-shadow: none !important;\n  opacity: 0.78;\n  letter-spacing: 0.02em;\n}\n\n/* 圆角输入框外层 (.surface-composer-card)：彻底清除内层直角焦点框 */\nhtml[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card {\n  border-radius: 20px !important;\n  border: 1px solid rgba(255, 255, 255, 0.16) !important;\n  transition: border-color 180ms ease, box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1) !important;\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card [contenteditable=\"true\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card [contenteditable=\"true\"]:focus,\nhtml[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card [contenteditable=\"true\"]:focus-visible,\nhtml[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card div:has(> [contenteditable=\"true\"]),\nhtml[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card textarea,\nhtml[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card textarea:focus,\nhtml[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card textarea:focus-visible {\n  outline: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card:focus-within {\n  border-color: rgba(255, 255, 255, 0.42) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 0 0 1px rgba(255, 255, 255, 0.42) !important;\n}\n\n/* 静默切换原生模型推理档位时短暂隐藏原生弹出菜单闪烁 */\nhtml.agy-silent-menu-pick [role=\"menu\"],\nhtml.agy-silent-menu-pick [data-radix-popper-content-wrapper] {\n  opacity: 0.001 !important;\n  pointer-events: none !important;\n}\n\n/* 输入框底栏内嵌：快捷光学推理强度胶囊 & 实时用量/缓存命中遥测条（全 5 套浅/深色主题统一强锁单行防折行） */\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-effort {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: center !important;\n  gap: 5px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-left: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid rgba(255, 255, 255, 0.16) !important;\n  background: rgba(255, 255, 255, 0.07) !important;\n  color: #F7FAFC !important;\n  font-size: 11px !important;\n  font-weight: 600 !important;\n  line-height: 1 !important;\n  letter-spacing: 0.01em;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease, background 160ms ease, box-shadow 180ms ease;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-effort:hover {\n  border-color: #FFFFFF !important;\n  background: rgba(255, 255, 255, 0.11) !important;\n  transform: translateY(-0.5px);\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-effort[data-level=\"extra-high\"] {\n  border-color: rgba(168, 85, 247, 0.52) !important;\n  background: linear-gradient(135deg, rgba(124, 58, 237, 0.24), rgba(192, 132, 252, 0.14)) !important;\n  color: #F7FAFC !important;\n  box-shadow: 0 0 12px rgba(147, 51, 234, 0.22);\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-effort[data-level=\"high\"] {\n  border-color: rgba(56, 189, 248, 0.45) !important;\n  background: linear-gradient(135deg, rgba(37, 99, 235, 0.22), rgba(56, 189, 248, 0.14)) !important;\n  color: #F7FAFC !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-effort[data-level=\"medium\"] {\n  border-color: rgba(255, 255, 255, 0.16) !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-effort .agy-ef-bars {\n  display: inline-flex !important;\n  align-items: flex-end !important;\n  gap: 1.5px !important;\n  height: 10px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-effort .agy-ef-bar {\n  display: inline-block !important;\n  width: 2.5px !important;\n  border-radius: 99px !important;\n  background: currentColor;\n  opacity: 0.24;\n  transition: opacity 160ms ease, background 160ms ease;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-effort .agy-ef-bar.on {\n  opacity: 0.96;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-effort[data-level=\"extra-high\"] .agy-ef-bar.on { background: #C084FC !important; }\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-effort[data-level=\"high\"] .agy-ef-bar.on { background: #38BDF8 !important; }\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-effort[data-level=\"medium\"] .agy-ef-bar.on { background: #94A3B8 !important; }\n\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-telemetry {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  gap: 6px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-right: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid transparent !important;\n  background: transparent !important;\n  color: rgba(235, 243, 250, 0.70) !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1 !important;\n  font-variant-numeric: tabular-nums;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 1 !important;\n  min-width: 0;\n  overflow: hidden;\n  transition: color 150ms ease, background 150ms ease, border-color 150ms ease;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-telemetry:hover {\n  color: #F7FAFC !important;\n  background: rgba(255, 255, 255, 0.07) !important;\n  border-color: rgba(255, 255, 255, 0.16) !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-telemetry > span {\n  display: inline-flex !important;\n  align-items: center !important;\n  white-space: nowrap !important;\n  flex-shrink: 0;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-telemetry .agy-tel-dot {\n  opacity: 0.45;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-telemetry .agy-tel-cache strong {\n  color: #7EE8B8 !important;\n  font-weight: 650 !important;\n  margin-left: 2px;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-inline-telemetry .agy-tel-ring {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  color: #F7FAFC !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 960px) {\n  html[data-agy-suite-theme=\"storm-glass\"] .agy-inline-telemetry .agy-tel-tps,\n  html[data-agy-suite-theme=\"storm-glass\"] .agy-inline-telemetry .agy-tel-sep1 { display: none !important; }\n}\n\n/* 输入框正下方：极简通透上下文窗口占用百分比与三段微光进度条（浅/深色自适应） */\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-composer-ctx-strip {\n  display: flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: space-between !important;\n  gap: 10px !important;\n  width: 100% !important;\n  margin-top: 6px !important;\n  padding: 3px 10px !important;\n  border-radius: 999px !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1.2 !important;\n  font-variant-numeric: tabular-nums;\n  color: rgba(235, 243, 250, 0.70) !important;\n  cursor: pointer;\n  user-select: none;\n  box-sizing: border-box !important;\n  transition: color 150ms ease, background 150ms ease;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-composer-ctx-strip:hover {\n  color: #F7FAFC !important;\n  background: rgba(255, 255, 255, 0.07) !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-ctx-left {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-ctx-dot {\n  display: inline-block !important;\n  width: 6px !important;\n  height: 6px !important;\n  border-radius: 99px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-ctx-pct {\n  color: #F7FAFC !important;\n  font-weight: 700 !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-ctx-bar {\n  display: flex !important;\n  flex: 1 1 auto !important;\n  min-width: 64px !important;\n  height: 4.5px !important;\n  border-radius: 999px !important;\n  background: rgba(255, 255, 255, 0.11) !important;\n  overflow: hidden !important;\n  gap: 1px !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-ctx-seg {\n  display: block !important;\n  height: 100% !important;\n  transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1);\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-ctx-right {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-ctx-right strong {\n  color: #7EE8B8 !important;\n  font-weight: 650 !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-ctx-warn {\n  color: #FF9AA8 !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 780px) {\n  html[data-agy-suite-theme=\"storm-glass\"] .agy-ctx-right { display: none !important; }\n}\n\n/* 可点击文件链接胶囊（[data-uri] / .inline-pill）：用主题强调链接色 + 同色微透底框，与正文及普通行内代码清晰区分 */\nhtml[data-agy-suite-theme=\"storm-glass\"] [data-uri].inline-pill,\nhtml[data-agy-suite-theme=\"storm-glass\"] .inline-pill[data-uri],\nhtml[data-agy-suite-theme=\"storm-glass\"] a[href^=\"file://\"] {\n  color: #99DBFF !important;\n  background: color-mix(in srgb, #99DBFF 13%, transparent) !important;\n  border: 1px solid color-mix(in srgb, #99DBFF 32%, transparent) !important;\n  border-radius: 6px !important;\n  padding: 0 5px !important;\n  transition: background 140ms ease, border-color 140ms ease, color 140ms ease !important;\n}\nhtml[data-agy-suite-theme=\"storm-glass\"] [data-uri].inline-pill:hover,\nhtml[data-agy-suite-theme=\"storm-glass\"] .inline-pill[data-uri]:hover,\nhtml[data-agy-suite-theme=\"storm-glass\"] a[href^=\"file://\"]:hover {\n  background: color-mix(in srgb, #99DBFF 22%, transparent) !important;\n  border-color: color-mix(in srgb, #99DBFF 54%, transparent) !important;\n}","crimson-ink":"/* 全局层叠、圆角输入框与柔和侧栏基础修复（始终生效，不受光学档位关闭影响） */\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-shell > .shrink-0.flex.bg-sidebar,\nhtml[data-agy-suite-theme=\"crimson-ink\"] div:has(> * > [data-testid=\"title-menu-bar\"]),\nhtml[data-agy-suite-theme=\"crimson-ink\"] div:has(> [data-testid=\"title-menu-bar\"]) {\n  position: relative !important;\n  z-index: 90 !important;\n  overflow: visible !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] [data-testid=\"title-menu-bar\"] {\n  position: relative !important;\n  z-index: 91 !important;\n  overflow: visible !important;\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] [data-testid=\"title-menu-bar\"] .border-menu-border {\n  position: absolute !important;\n  top: 100% !important;\n  left: 0 !important;\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] [data-testid=\"title-menu-bar\"] .border-menu-border,\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"menu\"].bg-card,\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-overlay.bg-card,\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"listbox\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] [aria-modal=\"true\"] {\n  background: #F5F4EE !important;\n  border: 1px solid #0C0C0E !important;\n  border-radius: 12px !important;\n  box-shadow: 5px 5px 0 #E60012 !important;\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-overlay,\nhtml[data-agy-suite-theme=\"crimson-ink\"] [data-radix-popper-content-wrapper] {\n  z-index: 200 !important;\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inset-shell {\n  position: relative;\n  z-index: 1;\n}\n\n/* 左侧会话栏：消除嵌套 .bg-sidebar 重复叠底与僵硬灰框（严禁命中顶栏下拉菜单 .border-menu-border 与 [role=\"menu\"]） */\nhtml[data-agy-suite-theme=\"crimson-ink\"] .bg-sidebar .bg-sidebar:not(.border-menu-border):not([role=\"menu\"]) {\n  background: transparent !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] .bg-sidebar [data-testid=\"project-header\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] .bg-sidebar a,\nhtml[data-agy-suite-theme=\"crimson-ink\"] .bg-sidebar button {\n  border-radius: 10px !important;\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] .bg-sidebar .group\\/section-header {\n  border: none !important;\n  background: transparent !important;\n  box-shadow: none !important;\n  opacity: 0.78;\n  letter-spacing: 0.02em;\n}\n\n/* 圆角输入框外层 (.surface-composer-card)：彻底清除内层直角焦点框 */\nhtml[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card {\n  border-radius: 20px !important;\n  border: 1px solid #0C0C0E !important;\n  transition: border-color 180ms ease, box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1) !important;\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card [contenteditable=\"true\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card [contenteditable=\"true\"]:focus,\nhtml[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card [contenteditable=\"true\"]:focus-visible,\nhtml[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card div:has(> [contenteditable=\"true\"]),\nhtml[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card textarea,\nhtml[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card textarea:focus,\nhtml[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card textarea:focus-visible {\n  outline: none !important;\n  border: none !important;\n  box-shadow: none !important;\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card:focus-within {\n  border-color: #E60012 !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.88), 0 0 0 1px #E60012 !important;\n}\n\n/* 静默切换原生模型推理档位时短暂隐藏原生弹出菜单闪烁 */\nhtml.agy-silent-menu-pick [role=\"menu\"],\nhtml.agy-silent-menu-pick [data-radix-popper-content-wrapper] {\n  opacity: 0.001 !important;\n  pointer-events: none !important;\n}\n\n/* 输入框底栏内嵌：快捷光学推理强度胶囊 & 实时用量/缓存命中遥测条（全 5 套浅/深色主题统一强锁单行防折行） */\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: center !important;\n  gap: 5px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-left: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid rgba(12, 12, 14, 0.26) !important;\n  background: rgba(12, 12, 14, 0.06) !important;\n  color: #101012 !important;\n  font-size: 11px !important;\n  font-weight: 600 !important;\n  line-height: 1 !important;\n  letter-spacing: 0.01em;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease, background 160ms ease, box-shadow 180ms ease;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort:hover {\n  border-color: #E60012 !important;\n  background: rgba(12, 12, 14, 0.08) !important;\n  transform: translateY(-0.5px);\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort[data-level=\"extra-high\"] {\n  border-color: rgba(109, 40, 217, 0.36) !important;\n  background: linear-gradient(135deg, rgba(109, 40, 217, 0.12), rgba(147, 51, 234, 0.08)) !important;\n  color: #5B21B6 !important;\n  box-shadow: 0 0 12px rgba(147, 51, 234, 0.12);\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort[data-level=\"high\"] {\n  border-color: rgba(2, 132, 199, 0.34) !important;\n  background: linear-gradient(135deg, rgba(2, 132, 199, 0.11), rgba(14, 165, 233, 0.07)) !important;\n  color: #075985 !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort[data-level=\"medium\"] {\n  border-color: #0C0C0E !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort .agy-ef-bars {\n  display: inline-flex !important;\n  align-items: flex-end !important;\n  gap: 1.5px !important;\n  height: 10px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort .agy-ef-bar {\n  display: inline-block !important;\n  width: 2.5px !important;\n  border-radius: 99px !important;\n  background: currentColor;\n  opacity: 0.24;\n  transition: opacity 160ms ease, background 160ms ease;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort .agy-ef-bar.on {\n  opacity: 0.96;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort[data-level=\"extra-high\"] .agy-ef-bar.on { background: #6D28D9 !important; }\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort[data-level=\"high\"] .agy-ef-bar.on { background: #0369A1 !important; }\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-effort[data-level=\"medium\"] .agy-ef-bar.on { background: #475569 !important; }\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-telemetry {\n  display: inline-flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  gap: 6px !important;\n  height: 26px !important;\n  padding: 0 9px !important;\n  margin-right: 4px !important;\n  border-radius: 999px !important;\n  border: 1px solid transparent !important;\n  background: transparent !important;\n  color: #56565E !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1 !important;\n  font-variant-numeric: tabular-nums;\n  cursor: pointer;\n  white-space: nowrap !important;\n  flex-shrink: 1 !important;\n  min-width: 0;\n  overflow: hidden;\n  transition: color 150ms ease, background 150ms ease, border-color 150ms ease;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-telemetry:hover {\n  color: #101012 !important;\n  background: rgba(12, 12, 14, 0.06) !important;\n  border-color: rgba(12, 12, 14, 0.26) !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-telemetry > span {\n  display: inline-flex !important;\n  align-items: center !important;\n  white-space: nowrap !important;\n  flex-shrink: 0;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-telemetry .agy-tel-dot {\n  opacity: 0.45;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-telemetry .agy-tel-cache strong {\n  color: #166534 !important;\n  font-weight: 650 !important;\n  margin-left: 2px;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-telemetry .agy-tel-ring {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  color: #101012 !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 960px) {\n  html[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-telemetry .agy-tel-tps,\n  html[data-agy-suite-theme=\"crimson-ink\"] .agy-inline-telemetry .agy-tel-sep1 { display: none !important; }\n}\n\n/* 输入框正下方：极简通透上下文窗口占用百分比与三段微光进度条（浅/深色自适应） */\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-composer-ctx-strip {\n  display: flex !important;\n  flex-direction: row !important;\n  flex-wrap: nowrap !important;\n  align-items: center !important;\n  justify-content: space-between !important;\n  gap: 10px !important;\n  width: 100% !important;\n  margin-top: 6px !important;\n  padding: 3px 10px !important;\n  border-radius: 999px !important;\n  font-size: 11px !important;\n  font-weight: 500 !important;\n  line-height: 1.2 !important;\n  font-variant-numeric: tabular-nums;\n  color: #56565E !important;\n  cursor: pointer;\n  user-select: none;\n  box-sizing: border-box !important;\n  transition: color 150ms ease, background 150ms ease;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-composer-ctx-strip:hover {\n  color: #101012 !important;\n  background: rgba(12, 12, 14, 0.06) !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-ctx-left {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-ctx-dot {\n  display: inline-block !important;\n  width: 6px !important;\n  height: 6px !important;\n  border-radius: 99px !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-ctx-pct {\n  color: #101012 !important;\n  font-weight: 700 !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-ctx-bar {\n  display: flex !important;\n  flex: 1 1 auto !important;\n  min-width: 64px !important;\n  height: 4.5px !important;\n  border-radius: 999px !important;\n  background: rgba(24, 28, 36, 0.10) !important;\n  overflow: hidden !important;\n  gap: 1px !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-ctx-seg {\n  display: block !important;\n  height: 100% !important;\n  transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1);\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-ctx-right {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 6px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-ctx-right strong {\n  color: #166534 !important;\n  font-weight: 650 !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-ctx-warn {\n  color: #E60012 !important;\n  font-weight: 650 !important;\n}\n@media (max-width: 780px) {\n  html[data-agy-suite-theme=\"crimson-ink\"] .agy-ctx-right { display: none !important; }\n}\n\n/* 可点击文件链接胶囊（[data-uri] / .inline-pill）：用主题强调链接色 + 同色微透底框，与正文及普通行内代码清晰区分 */\nhtml[data-agy-suite-theme=\"crimson-ink\"] [data-uri].inline-pill,\nhtml[data-agy-suite-theme=\"crimson-ink\"] .inline-pill[data-uri],\nhtml[data-agy-suite-theme=\"crimson-ink\"] a[href^=\"file://\"] {\n  color: #D80011 !important;\n  background: color-mix(in srgb, #D80011 10%, transparent) !important;\n  border: 1px solid color-mix(in srgb, #D80011 30%, transparent) !important;\n  border-radius: 6px !important;\n  padding: 0 5px !important;\n  transition: background 140ms ease, border-color 140ms ease, color 140ms ease !important;\n}\nhtml[data-agy-suite-theme=\"crimson-ink\"] [data-uri].inline-pill:hover,\nhtml[data-agy-suite-theme=\"crimson-ink\"] .inline-pill[data-uri]:hover,\nhtml[data-agy-suite-theme=\"crimson-ink\"] a[href^=\"file://\"]:hover {\n  background: color-mix(in srgb, #D80011 18%, transparent) !important;\n  border-color: color-mix(in srgb, #D80011 54%, transparent) !important;\n}"},"opticalPageCss":{"midnight":{"off":"","soft":"\n/* === Optical Prism Motion & Refraction Layer (soft) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 0 0 1px rgba(228, 232, 240, 0.46), 0 4px 12px rgba(255, 255, 255, 0.08); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 0 0 1px #E6E8EE, 0 6px calc(12px + 6px) rgba(198, 206, 220, 0.07); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"midnight\"] button,\nhtml[data-agy-suite-theme=\"midnight\"] a,\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"midnight\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(255, 255, 255, 0.14) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 2px 8px rgba(0, 0, 0, 0.48) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"midnight\"] .surface-composer-card:focus-within {\n  border-color: rgba(228, 232, 240, 0.46) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 0 0 1px rgba(228, 232, 240, 0.46), 0 4px 12px rgba(255, 255, 255, 0.08) !important;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"midnight\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, rgba(8, 9, 11, 0.86) 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(255, 255, 255, 0.14);\n  background: rgba(16, 17, 21, 0.82);\n  color: #F4F5F7;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.48);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #E6E8EE;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"midnight\"] *, html[data-agy-suite-theme=\"midnight\"] *::before, html[data-agy-suite-theme=\"midnight\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n","immersive":"\n/* === Optical Prism Motion & Refraction Layer (immersive) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 0 0 1px rgba(228, 232, 240, 0.46), 0 4px 22px rgba(255, 255, 255, 0.08); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 0 0 1px #E6E8EE, 0 6px calc(22px + 6px) rgba(198, 206, 220, 0.07); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"midnight\"] button,\nhtml[data-agy-suite-theme=\"midnight\"] a,\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"midnight\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"midnight\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(255, 255, 255, 0.14) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 2px 8px rgba(0, 0, 0, 0.48) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"midnight\"] .surface-composer-card:focus-within {\n  border-color: rgba(228, 232, 240, 0.46) !important;\n  animation: agyPrismBreath 4.2s ease-in-out infinite;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"midnight\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"midnight\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, rgba(8, 9, 11, 0.86) 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(255, 255, 255, 0.14);\n  background: rgba(16, 17, 21, 0.82);\n  color: #F4F5F7;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.48);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #E6E8EE;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"midnight\"] *, html[data-agy-suite-theme=\"midnight\"] *::before, html[data-agy-suite-theme=\"midnight\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n"},"warm-paper":{"off":"","soft":"\n/* === Optical Prism Motion & Refraction Layer (soft) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 253, 248, 0.85), 0 0 0 1px rgba(84, 115, 106, 0.42), 0 4px 12px rgba(84, 115, 106, 0.15); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 253, 248, 0.85), 0 0 0 1px #54736A, 0 6px calc(12px + 6px) rgba(168, 103, 83, 0.12); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"warm-paper\"] button,\nhtml[data-agy-suite-theme=\"warm-paper\"] a,\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(92, 80, 62, 0.12) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 253, 248, 0.85), 0 1px 3px rgba(68, 56, 38, 0.07) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"warm-paper\"] .surface-composer-card:focus-within {\n  border-color: rgba(84, 115, 106, 0.42) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 253, 248, 0.85), 0 0 0 1px rgba(84, 115, 106, 0.42), 0 4px 12px rgba(84, 115, 106, 0.15) !important;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"warm-paper\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 253, 248, 0.85);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, #EFEAE0 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(92, 80, 62, 0.12);\n  background: rgba(249, 245, 237, 0.92);\n  color: #2F2C27;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 0 1px 3px rgba(68, 56, 38, 0.07);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #54736A;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"warm-paper\"] *, html[data-agy-suite-theme=\"warm-paper\"] *::before, html[data-agy-suite-theme=\"warm-paper\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n","immersive":"\n/* === Optical Prism Motion & Refraction Layer (immersive) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 253, 248, 0.85), 0 0 0 1px rgba(84, 115, 106, 0.42), 0 4px 22px rgba(84, 115, 106, 0.15); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 253, 248, 0.85), 0 0 0 1px #54736A, 0 6px calc(22px + 6px) rgba(168, 103, 83, 0.12); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"warm-paper\"] button,\nhtml[data-agy-suite-theme=\"warm-paper\"] a,\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"warm-paper\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"warm-paper\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(92, 80, 62, 0.12) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 253, 248, 0.85), 0 1px 3px rgba(68, 56, 38, 0.07) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"warm-paper\"] .surface-composer-card:focus-within {\n  border-color: rgba(84, 115, 106, 0.42) !important;\n  animation: agyPrismBreath 4.2s ease-in-out infinite;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"warm-paper\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 253, 248, 0.85);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-paper\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, #EFEAE0 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(92, 80, 62, 0.12);\n  background: rgba(249, 245, 237, 0.92);\n  color: #2F2C27;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 0 1px 3px rgba(68, 56, 38, 0.07);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #54736A;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"warm-paper\"] *, html[data-agy-suite-theme=\"warm-paper\"] *::before, html[data-agy-suite-theme=\"warm-paper\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n"},"warm-obsidian":{"off":"","soft":"\n/* === Optical Prism Motion & Refraction Layer (soft) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 245, 230, 0.05), 0 0 0 1px rgba(212, 149, 106, 0.48), 0 4px 12px rgba(212, 149, 106, 0.20); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 245, 230, 0.05), 0 0 0 1px #D4956A, 0 6px calc(12px + 6px) rgba(143, 168, 147, 0.15); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] button,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] a,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(212, 149, 106, 0.14) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 245, 230, 0.05), 0 2px 6px rgba(6, 5, 4, 0.34) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .surface-composer-card:focus-within {\n  border-color: rgba(212, 149, 106, 0.48) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 245, 230, 0.05), 0 0 0 1px rgba(212, 149, 106, 0.48), 0 4px 12px rgba(212, 149, 106, 0.20) !important;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 245, 230, 0.05);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, #141310 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(212, 149, 106, 0.14);\n  background: rgba(28, 26, 23, 0.92);\n  color: #EAE3D6;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 0 2px 6px rgba(6, 5, 4, 0.34);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #D4956A;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"warm-obsidian\"] *, html[data-agy-suite-theme=\"warm-obsidian\"] *::before, html[data-agy-suite-theme=\"warm-obsidian\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n","immersive":"\n/* === Optical Prism Motion & Refraction Layer (immersive) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 245, 230, 0.05), 0 0 0 1px rgba(212, 149, 106, 0.48), 0 4px 22px rgba(212, 149, 106, 0.20); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 245, 230, 0.05), 0 0 0 1px #D4956A, 0 6px calc(22px + 6px) rgba(143, 168, 147, 0.15); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] button,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] a,\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"warm-obsidian\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(212, 149, 106, 0.14) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 245, 230, 0.05), 0 2px 6px rgba(6, 5, 4, 0.34) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] .surface-composer-card:focus-within {\n  border-color: rgba(212, 149, 106, 0.48) !important;\n  animation: agyPrismBreath 4.2s ease-in-out infinite;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"warm-obsidian\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 245, 230, 0.05);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"warm-obsidian\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, #141310 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(212, 149, 106, 0.14);\n  background: rgba(28, 26, 23, 0.92);\n  color: #EAE3D6;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 0 2px 6px rgba(6, 5, 4, 0.34);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #D4956A;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"warm-obsidian\"] *, html[data-agy-suite-theme=\"warm-obsidian\"] *::before, html[data-agy-suite-theme=\"warm-obsidian\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n"},"frosted-ceramic":{"off":"","soft":"\n/* === Optical Prism Motion & Refraction Layer (soft) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 0 0 1px rgba(79, 109, 245, 0.44), 0 4px 12px rgba(79, 109, 245, 0.14); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 0 0 1px #4F6DF5, 0 6px calc(12px + 6px) rgba(124, 92, 250, 0.12); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] button,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] a,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(79, 109, 245, 0.12) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 1px 3px rgba(24, 28, 36, 0.06) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .surface-composer-card:focus-within {\n  border-color: rgba(79, 109, 245, 0.44) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 0 0 1px rgba(79, 109, 245, 0.44), 0 4px 12px rgba(79, 109, 245, 0.14) !important;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, #F1F5FA 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(79, 109, 245, 0.12);\n  background: rgba(255, 255, 255, 0.86);\n  color: #181C24;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 0 1px 3px rgba(24, 28, 36, 0.06);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #4F6DF5;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"frosted-ceramic\"] *, html[data-agy-suite-theme=\"frosted-ceramic\"] *::before, html[data-agy-suite-theme=\"frosted-ceramic\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n","immersive":"\n/* === Optical Prism Motion & Refraction Layer (immersive) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 0 0 1px rgba(79, 109, 245, 0.44), 0 4px 22px rgba(79, 109, 245, 0.14); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 0 0 1px #4F6DF5, 0 6px calc(22px + 6px) rgba(124, 92, 250, 0.12); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] button,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] a,\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(79, 109, 245, 0.12) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 1px 3px rgba(24, 28, 36, 0.06) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] .surface-composer-card:focus-within {\n  border-color: rgba(79, 109, 245, 0.44) !important;\n  animation: agyPrismBreath 4.2s ease-in-out infinite;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"frosted-ceramic\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, #F1F5FA 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(79, 109, 245, 0.12);\n  background: rgba(255, 255, 255, 0.86);\n  color: #181C24;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 0 1px 3px rgba(24, 28, 36, 0.06);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #4F6DF5;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"frosted-ceramic\"] *, html[data-agy-suite-theme=\"frosted-ceramic\"] *::before, html[data-agy-suite-theme=\"frosted-ceramic\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n"},"storm-glass":{"off":"","soft":"\n/* === Optical Prism Motion & Refraction Layer (soft) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 0 0 1px rgba(255, 255, 255, 0.42), 0 4px 12px rgba(110, 178, 240, 0.14); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 0 0 1px #FFFFFF, 0 6px calc(12px + 6px) rgba(165, 224, 242, 0.11); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"storm-glass\"] button,\nhtml[data-agy-suite-theme=\"storm-glass\"] a,\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(255, 255, 255, 0.16) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 2px 10px rgba(0, 0, 0, 0.16) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card:focus-within {\n  border-color: rgba(255, 255, 255, 0.42) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 0 0 1px rgba(255, 255, 255, 0.42), 0 4px 12px rgba(110, 178, 240, 0.14) !important;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"storm-glass\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, rgba(8, 13, 20, 0.66) 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(255, 255, 255, 0.16);\n  background: rgba(255, 255, 255, 0.105);\n  color: #F7FAFC;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.16);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #FFFFFF;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"storm-glass\"] *, html[data-agy-suite-theme=\"storm-glass\"] *::before, html[data-agy-suite-theme=\"storm-glass\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n","immersive":"\n/* === Optical Prism Motion & Refraction Layer (immersive) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 0 0 1px rgba(255, 255, 255, 0.42), 0 4px 22px rgba(110, 178, 240, 0.14); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 0 0 1px #FFFFFF, 0 6px calc(22px + 6px) rgba(165, 224, 242, 0.11); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"storm-glass\"] button,\nhtml[data-agy-suite-theme=\"storm-glass\"] a,\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"storm-glass\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"storm-glass\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(255, 255, 255, 0.16) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 2px 10px rgba(0, 0, 0, 0.16) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"storm-glass\"] .surface-composer-card:focus-within {\n  border-color: rgba(255, 255, 255, 0.42) !important;\n  animation: agyPrismBreath 4.2s ease-in-out infinite;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"storm-glass\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"storm-glass\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, rgba(8, 13, 20, 0.66) 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(255, 255, 255, 0.16);\n  background: rgba(255, 255, 255, 0.105);\n  color: #F7FAFC;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.16);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #FFFFFF;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"storm-glass\"] *, html[data-agy-suite-theme=\"storm-glass\"] *::before, html[data-agy-suite-theme=\"storm-glass\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n"},"crimson-ink":{"off":"","soft":"\n/* === Optical Prism Motion & Refraction Layer (soft) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.88), 0 0 0 1px #E60012, 0 4px 12px rgba(230, 0, 18, 0.07); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.88), 0 0 0 1px #E60012, 0 6px calc(12px + 6px) rgba(12, 12, 14, 0.05); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"crimson-ink\"] button,\nhtml[data-agy-suite-theme=\"crimson-ink\"] a,\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(12, 12, 14, 0.26) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.88), 2px 2px 0 rgba(12, 12, 14, 0.24) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card:focus-within {\n  border-color: #E60012 !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.88), 0 0 0 1px #E60012, 0 4px 12px rgba(230, 0, 18, 0.07) !important;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"crimson-ink\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.88);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, #0C0C0E 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(12, 12, 14, 0.26);\n  background: rgba(245, 244, 238, 0.94);\n  color: #101012;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 2px 2px 0 rgba(12, 12, 14, 0.24);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #E60012;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"crimson-ink\"] *, html[data-agy-suite-theme=\"crimson-ink\"] *::before, html[data-agy-suite-theme=\"crimson-ink\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n","immersive":"\n/* === Optical Prism Motion & Refraction Layer (immersive) === */\n@keyframes agyPrismBreath {\n  0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.88), 0 0 0 1px #E60012, 0 4px 22px rgba(230, 0, 18, 0.07); }\n  50% { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.88), 0 0 0 1px #E60012, 0 6px calc(22px + 6px) rgba(12, 12, 14, 0.05); }\n}\n\n@keyframes agySpringPop {\n  0% { opacity: 0; transform: translateY(5px) scale(0.985); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */\nhtml[data-agy-suite-theme=\"crimson-ink\"] button,\nhtml[data-agy-suite-theme=\"crimson-ink\"] a,\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"tab\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"menuitem\"] {\n  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),\n              color 160ms ease,\n              border-color 180ms ease,\n              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),\n              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] button:active:not(:disabled) {\n  transform: scale(0.985);\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"menu\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"dialog\"],\nhtml[data-agy-suite-theme=\"crimson-ink\"] [role=\"listbox\"] {\n  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* 棱镜镜面高光卡片与圆角气泡 */\nhtml[data-agy-suite-theme=\"crimson-ink\"] .agy-user-bubble {\n  border-radius: 18px !important;\n  border: 1px solid rgba(12, 12, 14, 0.26) !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.88), 2px 2px 0 rgba(12, 12, 14, 0.24) !important;\n}\n\n/* 圆角输入框棱镜呼吸聚焦光效（外层圆角与内层去直角边框已由主主题表保障） */\nhtml[data-agy-suite-theme=\"crimson-ink\"] .surface-composer-card:focus-within {\n  border-color: #E60012 !important;\n  animation: agyPrismBreath 4.2s ease-in-out infinite;\n}\n\n/* 代码块镜面质感与折叠态过渡 */\nhtml[data-agy-suite-theme=\"crimson-ink\"] pre {\n  position: relative;\n  border-radius: var(--agy-radius-md, 11px);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.88);\n  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] pre[data-agy-folded=\"true\"] {\n  max-height: 240px !important;\n  overflow: hidden !important;\n}\n\nhtml[data-agy-suite-theme=\"crimson-ink\"] pre[data-agy-folded=\"true\"]::after {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 68px;\n  pointer-events: none;\n  background: linear-gradient(to bottom, transparent, #0C0C0E 88%);\n}\n\n.agy-code-fold-btn {\n  position: sticky;\n  float: right;\n  top: 8px;\n  right: 8px;\n  z-index: 6;\n  margin: 6px 6px -30px 0;\n  padding: 3px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(12, 12, 14, 0.26);\n  background: rgba(245, 244, 238, 0.94);\n  color: #101012;\n  backdrop-filter: blur(10px);\n  font-size: 11px;\n  font-family: var(--agy-font-sans);\n  cursor: pointer;\n  opacity: 0.88;\n  box-shadow: 2px 2px 0 rgba(12, 12, 14, 0.24);\n  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.agy-code-fold-btn:hover {\n  opacity: 1;\n  border-color: #E60012;\n  transform: translateY(-1px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  html[data-agy-suite-theme=\"crimson-ink\"] *, html[data-agy-suite-theme=\"crimson-ink\"] *::before, html[data-agy-suite-theme=\"crimson-ink\"] *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n"}},"opticalShadowCss":"\n    /* 1. 地平线光学极光层 + 指针视差聚光（pointer-events:none，绝不阻挡任何点击） */\n    .aurora-layer {\n      position: fixed;\n      inset: 0;\n      pointer-events: none;\n      overflow: hidden;\n      z-index: 0;\n      opacity: 0;\n      transition: opacity 380ms ease;\n    }\n    .aurora-layer.soft { opacity: 0.58; }\n    .aurora-layer.immersive { opacity: 1; }\n    .aurora-layer.sleeping .aurora-blob { animation-play-state: paused; }\n\n    .aurora-blob {\n      position: absolute;\n      border-radius: 999px;\n      filter: blur(72px);\n      will-change: transform;\n      pointer-events: none;\n    }\n    .aurora-top-left {\n      width: 44vw;\n      height: 22vh;\n      top: -12vh;\n      left: 6vw;\n      background: radial-gradient(circle, var(--d-aurora-a) 0%, transparent 72%);\n      animation: agyAuroraDriftA 18s ease-in-out infinite alternate;\n    }\n    .aurora-top-right {\n      width: 38vw;\n      height: 20vh;\n      top: -10vh;\n      right: 4vw;\n      background: radial-gradient(circle, var(--d-aurora-b) 0%, transparent 72%);\n      animation: agyAuroraDriftB 22s ease-in-out infinite alternate;\n    }\n    .aurora-horizon {\n      width: 56vw;\n      height: 18vh;\n      bottom: -11vh;\n      left: 22vw;\n      background: radial-gradient(circle, var(--d-aurora-c) 0%, transparent 72%);\n      animation: agyAuroraDriftA 26s ease-in-out infinite alternate-reverse;\n    }\n    .cursor-glow {\n      position: fixed;\n      width: 340px;\n      height: 340px;\n      margin-left: -170px;\n      margin-top: -170px;\n      border-radius: 999px;\n      background: radial-gradient(circle, var(--d-spotlight) 0%, transparent 68%);\n      pointer-events: none;\n      opacity: 0;\n      transition: opacity 420ms ease;\n      will-change: transform, opacity;\n    }\n    .cursor-glow.active { opacity: 1; }\n\n    @keyframes agyAuroraDriftA {\n      0% { transform: translate3d(0, 0, 0) scale(1); }\n      100% { transform: translate3d(3.5vw, 1.5vh, 0) scale(1.08); }\n    }\n    @keyframes agyAuroraDriftB {\n      0% { transform: translate3d(0, 0, 0) scale(1); }\n      100% { transform: translate3d(-3vw, 2vh, 0) scale(1.06); }\n    }\n\n    /* 2. 点击光学水波涟漪 */\n    .ripple-stage {\n      position: fixed;\n      inset: 0;\n      pointer-events: none;\n      overflow: hidden;\n      z-index: 2147483635;\n    }\n    .optical-ripple {\n      position: fixed;\n      width: 14px;\n      height: 14px;\n      margin-left: -7px;\n      margin-top: -7px;\n      border-radius: 999px;\n      border: 1.5px solid var(--d-ripple);\n      background: radial-gradient(circle, var(--d-ripple) 0%, transparent 66%);\n      pointer-events: none;\n      animation: agyRippleExpand 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards;\n    }\n    @keyframes agyRippleExpand {\n      0% { transform: scale(0.4); opacity: 0.78; }\n      100% { transform: scale(5.6); opacity: 0; }\n    }\n\n    /* 3. 悬浮胶囊行（主题胶囊 + 硼硅玻璃上下文液位试管） */\n    .dock-bar {\n      display: inline-flex;\n      align-items: center;\n      gap: 7px;\n    }\n    .vial-btn {\n      position: relative;\n      display: inline-flex;\n      align-items: center;\n      gap: 6px;\n      height: 34px;\n      padding: 0 10px 0 7px;\n      border-radius: 999px;\n      border: 1px solid var(--d-border);\n      background: var(--d-pill-bg);\n      color: var(--d-fg);\n      backdrop-filter: blur(14px);\n      box-shadow: var(--d-shadow);\n      cursor: pointer;\n      font-size: 11px;\n      font-weight: 600;\n      font-variant-numeric: tabular-nums;\n      opacity: 0.90;\n      transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms ease, opacity 150ms ease;\n    }\n    .vial-btn:hover { opacity: 1; transform: translateY(-1px); border-color: var(--d-accent); }\n    .vial-btn.hidden { display: none; }\n    .vial-glass {\n      position: relative;\n      width: 16px;\n      height: 22px;\n      border-radius: 5px 5px 8px 8px;\n      border: 1.2px solid rgba(255, 255, 255, 0.28);\n      background: rgba(128, 128, 128, 0.14);\n      overflow: hidden;\n      box-shadow: inset 1px 0 2px rgba(255, 255, 255, 0.25);\n    }\n    .vial-svg {\n      position: absolute;\n      inset: 0;\n      width: 100%;\n      height: 100%;\n    }\n    .vial-wave {\n      animation: agyWaveSlide 3.2s linear infinite;\n    }\n    .vial-wave-back {\n      animation: agyWaveSlide 4.8s linear infinite reverse;\n      opacity: 0.55;\n    }\n    .vial-btn.sleeping .vial-wave,\n    .vial-btn.sleeping .vial-wave-back {\n      animation-play-state: paused;\n    }\n    @keyframes agyWaveSlide {\n      0% { transform: translateX(0); }\n      100% { transform: translateX(-16px); }\n    }\n\n    /* 上下文全息遥测 + 5h 模型配额池 + 活跃轨迹 双栏玻璃详卡（参考 obsidian-prism 硼硅玻璃视觉） */\n    .vial-card {\n      width: min(448px, calc(100vw - 28px));\n      border-radius: 16px;\n      border: 1px solid var(--d-border);\n      background: var(--d-panel-bg);\n      color: var(--d-fg);\n      backdrop-filter: blur(26px) saturate(155%);\n      -webkit-backdrop-filter: blur(26px) saturate(155%);\n      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), var(--d-shadow);\n      padding: 13px 14px;\n      display: none;\n      flex-direction: column;\n      gap: 10px;\n      font-variant-numeric: tabular-nums;\n      animation: popIn 180ms cubic-bezier(0.22, 1, 0.36, 1);\n    }\n    .vial-card.open { display: flex; }\n\n    .holo-top {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      padding-bottom: 8px;\n      border-bottom: 1px solid var(--d-border);\n    }\n    .holo-tabs {\n      display: inline-flex;\n      gap: 3px;\n      padding: 2px;\n      border-radius: 9px;\n      border: 1px solid var(--d-border);\n      background: var(--d-card-bg);\n    }\n    .holo-tab {\n      border: none;\n      background: transparent;\n      color: var(--d-muted);\n      font-size: 11px;\n      font-weight: 550;\n      padding: 4px 9px;\n      border-radius: 7px;\n      cursor: pointer;\n      transition: all 140ms ease;\n    }\n    .holo-tab:hover { color: var(--d-fg); }\n    .holo-tab.active {\n      background: var(--d-accent);\n      color: var(--d-accent-fg);\n      font-weight: 650;\n    }\n\n    .holo-body {\n      display: grid;\n      grid-template-columns: 88px minmax(0, 1fr);\n      gap: 12px;\n      align-items: stretch;\n    }\n    .holo-vial-col {\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      padding: 8px 6px;\n      border-radius: 12px;\n      border: 1px solid var(--d-border);\n      background: var(--d-card-bg);\n    }\n    .holo-vial-head {\n      width: 100%;\n      display: flex;\n      justify-content: space-between;\n      align-items: baseline;\n      font-size: 10px;\n      color: var(--d-muted);\n    }\n    .holo-vial-head strong {\n      font-size: 11.5px;\n      color: var(--d-fg);\n    }\n    .holo-tube-wrap {\n      position: relative;\n      display: flex;\n      align-items: center;\n      gap: 4px;\n      height: 152px;\n    }\n    .holo-tube {\n      position: relative;\n      width: 34px;\n      height: 148px;\n      border-radius: 14px 14px 18px 18px;\n      border: 1.5px solid var(--d-tube-border, rgba(255, 255, 255, 0.24));\n      background: linear-gradient(90deg, rgba(255,255,255,0.12) 0%, rgba(128,128,128,0.06) 45%, rgba(0,0,0,0.10) 100%);\n      overflow: hidden;\n      box-shadow: inset 2px 0 6px rgba(255, 255, 255, 0.22), inset -2px 0 6px rgba(0, 0, 0, 0.14);\n    }\n    .holo-tube::after {\n      content: '';\n      position: absolute;\n      top: 8px;\n      left: 5px;\n      width: 4px;\n      bottom: 12px;\n      border-radius: 99px;\n      background: linear-gradient(180deg, rgba(255,255,255,0.42), rgba(255,255,255,0.06));\n      pointer-events: none;\n    }\n    .holo-ticks {\n      display: flex;\n      flex-direction: column;\n      justify-content: space-between;\n      height: 118px;\n      font-size: 9px;\n      color: var(--d-muted);\n      font-family: ui-monospace, Consolas, monospace;\n      opacity: 0.8;\n    }\n    .holo-status-pill {\n      display: inline-flex;\n      align-items: center;\n      gap: 4px;\n      font-size: 9.5px;\n      font-weight: 650;\n      letter-spacing: 0.08em;\n      color: var(--d-muted);\n      text-transform: uppercase;\n    }\n    .holo-status-dot {\n      width: 6px;\n      height: 6px;\n      border-radius: 99px;\n      background: #7EE8B8;\n      box-shadow: 0 0 8px rgba(126, 232, 184, 0.7);\n    }\n    .holo-status-dot.idle {\n      background: var(--d-muted);\n      box-shadow: none;\n      opacity: 0.6;\n    }\n\n    .holo-main-col {\n      display: flex;\n      flex-direction: column;\n      gap: 9px;\n      min-width: 0;\n    }\n    .holo-box {\n      padding: 8px 10px;\n      border-radius: 11px;\n      border: 1px solid var(--d-border);\n      background: var(--d-card-bg);\n      display: flex;\n      flex-direction: column;\n      gap: 5px;\n    }\n    .holo-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 6px;\n      font-size: 11px;\n    }\n    .holo-badge-verified {\n      padding: 1px 6px;\n      border-radius: 5px;\n      font-size: 9.5px;\n      font-weight: 700;\n      letter-spacing: 0.06em;\n      color: var(--d-verified-fg, #6EE7B7);\n      background: var(--d-verified-bg, rgba(16, 185, 129, 0.14));\n      border: 1px solid var(--d-verified-border, rgba(52, 211, 153, 0.36));\n    }\n    .holo-model-line {\n      font-size: 11.5px;\n      font-weight: 650;\n      color: var(--d-fg);\n      font-family: ui-monospace, Consolas, monospace;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n    .holo-kv-strip {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 6px;\n      font-size: 10.5px;\n      color: var(--d-muted);\n      font-family: ui-monospace, Consolas, monospace;\n    }\n    .holo-kv-strip strong {\n      color: var(--d-fg);\n      font-weight: 650;\n    }\n\n    /* 三段上下文光谱条 */\n    .spectrum-bar {\n      height: 6px;\n      border-radius: 999px;\n      background: var(--d-hover);\n      overflow: hidden;\n      display: flex;\n      gap: 1.5px;\n    }\n    .spectrum-seg {\n      height: 100%;\n      transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1);\n    }\n    .breakdown-list {\n      display: flex;\n      flex-direction: column;\n      gap: 3px;\n      font-size: 10.5px;\n    }\n    .breakdown-item {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 6px;\n    }\n    .breakdown-l {\n      display: inline-flex;\n      align-items: center;\n      gap: 5px;\n      color: var(--d-muted);\n    }\n    .breakdown-dot {\n      width: 6px;\n      height: 6px;\n      border-radius: 2px;\n      flex-shrink: 0;\n    }\n    .breakdown-v {\n      font-family: ui-monospace, Consolas, monospace;\n      font-weight: 600;\n      color: var(--d-fg);\n    }\n\n    /* 5h 模型配额池进度条 */\n    .pool-list {\n      display: flex;\n      flex-direction: column;\n      gap: 6px;\n    }\n    .pool-item {\n      display: flex;\n      flex-direction: column;\n      gap: 3px;\n    }\n    .pool-head {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 6px;\n      font-size: 11px;\n    }\n    .pool-name {\n      display: inline-flex;\n      align-items: center;\n      gap: 5px;\n      font-weight: 600;\n      color: var(--d-fg);\n    }\n    .pool-meta {\n      display: inline-flex;\n      align-items: center;\n      gap: 6px;\n      font-size: 10.5px;\n      font-family: ui-monospace, Consolas, monospace;\n    }\n    .pool-reset { color: var(--d-muted); }\n    .pool-track {\n      height: 5px;\n      border-radius: 999px;\n      background: var(--d-hover);\n      overflow: hidden;\n    }\n    .pool-fill {\n      height: 100%;\n      border-radius: 999px;\n      transition: width 320ms cubic-bezier(0.22, 1, 0.36, 1);\n      box-shadow: 0 0 10px currentColor;\n    }\n\n    /* 28 天异界远征历与冒险者阶位卡 */\n    .heatmap-grid {\n      display: grid;\n      grid-template-columns: repeat(14, 1fr);\n      gap: 4px;\n      padding: 6px 0;\n    }\n    .hm-cell {\n      aspect-ratio: 1;\n      border-radius: 4px;\n      background: var(--d-hover);\n      border: 1px solid rgba(255, 255, 255, 0.04);\n      transition: transform 140ms ease;\n    }\n    .hm-cell:hover { transform: scale(1.18); }\n    .hm-cell.l1 { background: rgba(139, 92, 246, 0.28); }\n    .hm-cell.l2 { background: rgba(139, 92, 246, 0.50); }\n    .hm-cell.l3 { background: rgba(167, 139, 250, 0.74); }\n    .hm-cell.l4 { background: #C4B5FD; box-shadow: 0 0 8px rgba(196, 181, 253, 0.55); }\n    .adv-hero-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      margin-top: 2px;\n    }\n    .milestone-hero {\n      font-size: 15.5px;\n      font-weight: 700;\n      letter-spacing: -0.01em;\n      color: var(--d-fg);\n      display: inline-flex;\n      align-items: baseline;\n      gap: 6px;\n    }\n    .adv-lv {\n      font-family: ui-monospace, Consolas, monospace;\n      font-size: 13px;\n      font-weight: 700;\n      color: var(--d-accent);\n    }\n    .adv-rank-badge {\n      display: inline-flex;\n      align-items: center;\n      padding: 2px 7px;\n      border-radius: 999px;\n      font-family: ui-monospace, Consolas, monospace;\n      font-size: 10px;\n      font-weight: 700;\n      letter-spacing: 0.06em;\n      border: 1px solid currentColor;\n      background: rgba(255, 255, 255, 0.04);\n      flex-shrink: 0;\n    }\n    .adv-exp-row {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n      margin: 4px 0 2px;\n    }\n    .adv-exp-track {\n      flex: 1;\n      height: 5px;\n      border-radius: 999px;\n      background: var(--d-hover);\n      overflow: hidden;\n    }\n    .adv-exp-fill {\n      height: 100%;\n      border-radius: 999px;\n      transition: width 320ms cubic-bezier(0.22, 1, 0.36, 1);\n      box-shadow: 0 0 8px currentColor;\n    }\n    .adv-exp-text {\n      font-family: ui-monospace, Consolas, monospace;\n      font-size: 10px;\n      color: var(--d-muted);\n      white-space: nowrap;\n    }\n    .milestone-sub {\n      font-size: 11px;\n      color: var(--d-muted);\n      line-height: 1.5;\n    }\n\n    .holo-foot {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 6px;\n      padding-top: 7px;\n      border-top: 1px solid var(--d-border);\n      font-size: 10.5px;\n      color: var(--d-muted);\n    }\n    .holo-foot-actions {\n      display: inline-flex;\n      align-items: center;\n      gap: 5px;\n    }\n    .mini-act-btn {\n      border: 1px solid var(--d-border);\n      background: var(--d-card-bg);\n      color: var(--d-fg);\n      border-radius: 7px;\n      padding: 3px 7px;\n      font-size: 10.5px;\n      cursor: pointer;\n      transition: all 130ms ease;\n    }\n    .mini-act-btn:hover {\n      border-color: var(--d-accent);\n      background: var(--d-accent-soft);\n    }\n\n    /* 顶栏右上角常驻 5h 额度 & 缓存胶囊（避让 Windows 右上角原生窗口按钮 156px） */\n    .top-quota-pill {\n      position: fixed;\n      top: 4px;\n      right: 158px;\n      height: 22px;\n      padding: 0 9px;\n      border-radius: 999px;\n      border: 1px solid var(--d-border);\n      background: var(--d-pill-bg);\n      color: var(--d-fg);\n      backdrop-filter: blur(14px);\n      -webkit-backdrop-filter: blur(14px);\n      display: inline-flex;\n      align-items: center;\n      gap: 7px;\n      font-size: 10.5px;\n      font-weight: 600;\n      font-variant-numeric: tabular-nums;\n      pointer-events: auto;\n      cursor: pointer;\n      z-index: 2147483642;\n      opacity: 0.92;\n      transition: opacity 150ms ease, border-color 150ms ease, transform 150ms ease;\n    }\n    .top-quota-pill:hover {\n      opacity: 1;\n      border-color: var(--d-accent);\n      transform: translateY(-0.5px);\n    }\n    .top-quota-pill.hidden { display: none; }\n    .top-quota-bar {\n      width: 34px;\n      height: 4px;\n      border-radius: 99px;\n      background: var(--d-hover);\n      overflow: hidden;\n    }\n    .top-quota-bar-fill {\n      height: 100%;\n      border-radius: 99px;\n      background: linear-gradient(90deg, #60A5FA, #A78BFA);\n      transition: width 280ms ease;\n    }\n    .top-quota-muted {\n      color: var(--d-muted);\n      font-weight: 500;\n    }\n\n    /* 光学推理强度设置浮卡（复刻 obsidian-prism 粒子极光 / 液态水银推理等级滑条） */\n    .effort-card {\n      position: fixed;\n      width: min(336px, calc(100vw - 28px));\n      border-radius: 16px;\n      border: 1px solid var(--d-border);\n      background: var(--d-panel-bg);\n      color: var(--d-fg);\n      backdrop-filter: blur(26px) saturate(160%);\n      -webkit-backdrop-filter: blur(26px) saturate(160%);\n      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 18px 46px rgba(0, 0, 0, 0.44);\n      padding: 13px 14px;\n      display: none;\n      flex-direction: column;\n      gap: 11px;\n      pointer-events: auto;\n      z-index: 2147483645;\n      animation: popIn 170ms cubic-bezier(0.22, 1, 0.36, 1);\n    }\n    .effort-card.open { display: flex; }\n    .effort-head {\n      display: flex;\n      align-items: flex-start;\n      justify-content: space-between;\n      gap: 8px;\n    }\n    .effort-model {\n      font-size: 13px;\n      font-weight: 700;\n      color: var(--d-fg);\n      display: flex;\n      align-items: center;\n      gap: 6px;\n    }\n    .effort-desc {\n      font-size: 11px;\n      color: var(--d-muted);\n      margin-top: 2px;\n    }\n    .effort-pill-badge {\n      padding: 2px 8px;\n      border-radius: 999px;\n      font-size: 10.5px;\n      font-weight: 650;\n      border: 1px solid var(--d-border);\n      background: var(--d-card-bg);\n      color: var(--d-fg);\n      white-space: nowrap;\n    }\n    .effort-slider-box {\n      padding: 10px 11px;\n      border-radius: 12px;\n      border: 1px solid var(--d-border);\n      background: var(--d-card-bg);\n      display: flex;\n      flex-direction: column;\n      gap: 9px;\n    }\n    .effort-slider-top {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      font-size: 11.5px;\n    }\n    .effort-level-name {\n      font-weight: 700;\n      letter-spacing: 0.02em;\n    }\n    @keyframes agySparkDrift {\n      0% { background-position: 0% 50%, 0 0, 12px 6px; }\n      100% { background-position: 200% 50%, 60px 0, -48px 0; }\n    }\n    .effort-track {\n      position: relative;\n      height: 24px;\n      border-radius: 999px;\n      background: var(--d-track-bg, rgba(128, 128, 128, 0.16));\n      border: 1px solid var(--d-tube-border, rgba(255, 255, 255, 0.14));\n      overflow: hidden;\n      cursor: grab;\n      touch-action: none;\n      box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.22);\n      user-select: none;\n    }\n    .effort-track.dragging {\n      cursor: grabbing;\n    }\n    .effort-fill {\n      position: absolute;\n      left: 0;\n      top: 0;\n      bottom: 0;\n      border-radius: 999px;\n      transition: width 240ms cubic-bezier(0.22, 1, 0.36, 1), background 240ms ease, box-shadow 240ms ease;\n      pointer-events: none;\n    }\n    .effort-track.dragging .effort-fill {\n      transition: background 150ms ease, box-shadow 150ms ease;\n    }\n    /* Extra High：高能极光紫星尘粒子条 */\n    .effort-track[data-level=\"extra-high\"] .effort-fill {\n      background-image:\n        radial-gradient(circle at 18% 35%, rgba(255,255,255,0.92) 1.3px, transparent 2px),\n        radial-gradient(circle at 52% 68%, rgba(255,255,255,0.85) 1.1px, transparent 1.8px),\n        radial-gradient(circle at 78% 32%, rgba(255,255,255,0.90) 1.4px, transparent 2px),\n        linear-gradient(90deg, #3B28CC 0%, #7C3AED 45%, #A855F7 82%, #E879F9 100%);\n      background-size: 64px 24px, 54px 24px, 72px 24px, 200% 100%;\n      animation: agySparkDrift 5.5s linear infinite;\n      box-shadow: 0 0 20px rgba(168, 85, 247, 0.65);\n    }\n    /* High：深海电离青蓝流光条 */\n    .effort-track[data-level=\"high\"] .effort-fill {\n      background-image:\n        radial-gradient(circle at 26% 42%, rgba(255,255,255,0.88) 1.2px, transparent 1.8px),\n        radial-gradient(circle at 68% 62%, rgba(255,255,255,0.80) 1.1px, transparent 1.8px),\n        linear-gradient(90deg, #1D4ED8 0%, #0EA5E9 55%, #67E8F9 100%);\n      background-size: 68px 24px, 56px 24px, 200% 100%;\n      animation: agySparkDrift 7s linear infinite;\n      box-shadow: 0 0 18px rgba(56, 189, 248, 0.55);\n    }\n    /* Medium：柔和星雾靛银 */\n    .effort-track[data-level=\"medium\"] .effort-fill {\n      background: linear-gradient(90deg, #475569 0%, #64748B 50%, #CBD5E1 100%);\n      box-shadow: 0 0 12px rgba(148, 163, 184, 0.35);\n    }\n    /* Low：液态水银金属拉丝玻璃（致敬截图右下角效果） */\n    .effort-track[data-level=\"low\"] .effort-fill {\n      background: linear-gradient(105deg, #3F4652 0%, #E2E8F0 35%, #717B8A 58%, #FFFFFF 82%, #4B5563 100%);\n      background-size: 200% 100%;\n      animation: agySparkDrift 8s linear infinite;\n      box-shadow: inset 0 1px 0 rgba(255,255,255,0.7), 0 0 12px rgba(226,232,240,0.35);\n    }\n    .effort-knob {\n      position: absolute;\n      top: 2px;\n      width: 20px;\n      height: 20px;\n      margin-left: -22px;\n      border-radius: 999px;\n      background: #FFFFFF;\n      box-shadow: 0 0 14px rgba(255, 255, 255, 0.92), 0 2px 6px rgba(0, 0, 0, 0.35);\n      transition: left 240ms cubic-bezier(0.22, 1, 0.36, 1), transform 140ms ease, box-shadow 140ms ease;\n      pointer-events: none;\n    }\n    .effort-track.dragging .effort-knob {\n      transition: transform 120ms ease, box-shadow 120ms ease;\n      transform: scale(1.12);\n      box-shadow: 0 0 18px rgba(255, 255, 255, 1), 0 2px 10px rgba(0, 0, 0, 0.45);\n    }\n    .effort-stops {\n      display: grid;\n      grid-template-columns: repeat(4, 1fr);\n      gap: 5px;\n    }\n    .effort-stop-btn {\n      border: 1px solid var(--d-border);\n      background: transparent;\n      color: var(--d-muted);\n      font-size: 11px;\n      font-weight: 550;\n      padding: 5px 4px;\n      border-radius: 8px;\n      cursor: pointer;\n      transition: all 140ms ease;\n    }\n    .effort-stop-btn:hover { color: var(--d-fg); border-color: var(--d-accent); }\n    .effort-stop-btn.active {\n      background: var(--d-accent-soft);\n      border-color: var(--d-accent);\n      color: var(--d-fg);\n      font-weight: 700;\n    }\n\n    @keyframes agyBubbleRise {\n      0% { transform: translateY(0); opacity: 0; }\n      20% { opacity: 0.7; }\n      85% { opacity: 0.5; }\n      100% { transform: translateY(-76px); opacity: 0; }\n    }\n    .vial-bubble {\n      animation: agyBubbleRise 4.2s ease-in infinite;\n    }\n    .vial-bubble-b {\n      animation: agyBubbleRise 5.6s ease-in 1.4s infinite;\n    }\n\n    /* 4. 划词 / 思考块双语对照翻译浮条 */\n    .sel-trans-pill {\n      position: fixed;\n      pointer-events: auto;\n      display: none;\n      align-items: center;\n      gap: 6px;\n      padding: 5px 10px;\n      border-radius: 999px;\n      border: 1px solid var(--d-accent);\n      background: var(--d-panel-bg);\n      color: var(--d-fg);\n      backdrop-filter: blur(16px);\n      box-shadow: var(--d-shadow);\n      font-size: 12px;\n      font-weight: 500;\n      cursor: pointer;\n      z-index: 2147483646;\n      animation: popIn 140ms cubic-bezier(0.22, 1, 0.36, 1);\n    }\n    .sel-trans-pill.open { display: inline-flex; }\n    .sel-trans-pill:hover { background: var(--d-accent); color: var(--d-accent-fg); }\n\n    .trans-popover {\n      position: fixed;\n      pointer-events: auto;\n      width: min(440px, calc(100vw - 32px));\n      max-height: 52vh;\n      overflow: auto;\n      border-radius: 14px;\n      border: 1px solid var(--d-accent);\n      background: var(--d-panel-bg);\n      color: var(--d-fg);\n      backdrop-filter: blur(20px);\n      box-shadow: var(--d-shadow);\n      padding: 12px 14px;\n      display: none;\n      flex-direction: column;\n      gap: 8px;\n      z-index: 2147483646;\n      animation: popIn 160ms cubic-bezier(0.22, 1, 0.36, 1);\n    }\n    .trans-popover.open { display: flex; }\n    .trans-src {\n      font-size: 11.5px;\n      color: var(--d-muted);\n      line-height: 1.5;\n      padding-bottom: 7px;\n      border-bottom: 1px solid var(--d-border);\n      white-space: pre-wrap;\n    }\n    .trans-zh {\n      font-size: 13px;\n      color: var(--d-fg);\n      line-height: 1.65;\n      white-space: pre-wrap;\n    }\n  ","protectedSelector":"code,pre,kbd,samp,var,script,style,noscript,svg,math,textarea,input,[contenteditable=\"true\"],[contenteditable=\"\"],.monaco-editor,.monaco-diff-editor,.xterm,.cm-editor,.CodeMirror,.hljs,.shiki,[data-code-block],[data-language],[data-agy-no-i18n],#agy-theme-suite-host","exactDict":{"File":"文件","Edit":"编辑","View":"视图","Window":"窗口","Selection":"选择","Go":"转到","Run":"运行","Help":"帮助","Workspace":"工作区","Workspaces":"工作区","New Window":"新建窗口","Close Window":"关闭窗口","Reload":"重新加载","Reload Window":"重新加载窗口","Toggle Sidebar":"切换侧边栏","Toggle Auxiliary Pane":"切换辅助面板","Zoom In":"放大","Zoom Out":"缩小","Reset Zoom":"重置缩放","Actual Size":"实际大小","Toggle Full Screen":"切换全屏","Minimize":"最小化","Maximize":"最大化","Bring All to Front":"前置全部窗口","Developer Tools":"开发者工具","Toggle Developer Tools":"切换开发者工具","Command Palette":"命令面板","Create Project":"新建项目","Quit":"退出","Exit":"退出","New Conversation":"新建对话","New Chat":"新建对话","Conversations":"对话列表","All Conversations":"全部对话","Recent":"最近对话","Recent chats":"最近对话","Pinned":"已置顶","Starred":"已星标","Archived":"已归档","Projects":"项目列表","Project":"项目","Open Project":"打开项目","Open Folder":"打开文件夹","New Project":"新建项目","Add Project":"添加项目","Remove Project":"移除项目","Clone Repository":"克隆仓库","Outside of Project":"无关联项目","No Project":"无项目","Scheduled Tasks":"定时任务","Scheduled":"定时任务","Automations":"自动化任务","Automation":"自动化任务","Skills & Customizations":"技能与扩展","Customizations":"自定义扩展","Skills":"技能","Skill":"技能","Plugins":"插件","Plugin":"插件","Rules":"规则","Rule":"规则","Hooks":"钩子","Hook":"钩子","MCP Servers":"MCP 服务","MCP":"MCP 服务","Marketplace":"插件市场","Agent Marketplace":"智能体市场","Browse Marketplace":"浏览插件市场","Discover":"发现","Browse":"浏览","Settings":"系统设置","Preferences":"偏好设置","Documentation":"官方文档","Release Notes":"发布说明","Changelog":"更新日志","Feedback":"意见反馈","Report Issue":"反馈问题","Sign out":"退出登录","Sign in":"登录","Log out":"退出登录","Log in":"登录","Subagents":"子智能体","Subagent":"子智能体","Background Tasks":"后台任务","Tasks":"任务","Artifacts":"产物","Artifact":"产物","Files Changed":"文件变更","Files":"文件","Changes":"变更","Review":"审查","Review Changes":"审查变更","Terminals":"终端","Terminal":"终端","Browser":"浏览器","Outline":"大纲","Overview":"总览","Preview":"预览","Diff":"差异对比","Timeline":"时间线","Logs":"日志","Output":"输出","Task Progress":"任务进度","No changes":"暂无文件变更","No files changed":"暂无文件变更","No artifacts":"暂无产物","No artifacts yet":"暂无产物","No terminals":"暂无终端会话","No active terminals":"暂无活动终端","No background tasks":"暂无后台任务","No subagents":"暂无子智能体","No scheduled tasks":"暂无定时任务","No conversations":"暂无对话记录","Accept All":"全部接受","Reject All":"全部拒绝","Keep All":"全部保留","Undo All":"全部撤销","Stage":"暂存","Unstage":"取消暂存","Discard":"丢弃更改","Open in Editor":"在编辑器中打开","Reveal in File Explorer":"在文件资源管理器中显示","Copy Path":"复制路径","Ask anything...":"输入任何问题，或按 / 调用指令...","Ask anything, @ to mention, / for actions":"输入任意内容，@ 引用上下文，/ 调用指令","Ask anything, or type / for commands...":"输入问题，或按 / 调用快捷命令...","Ask anything or type / for skills...":"输入问题，或按 / 调用技能...","Message Antigravity...":"向 Antigravity 发送指令...","Ask or assign a task...":"提问或分配任务...","Type a message...":"输入消息...","Search conversations...":"搜索对话记录...","Search plugins...":"搜索插件...","Search skills...":"搜索技能...","Search settings...":"搜索设置项...","Search files...":"搜索文件...","Search...":"搜索...","Auto":"自动","Fast":"快速","Balanced":"均衡","Deep":"深度","Low":"低","Medium":"中","High":"高","Extra High":"极高","Max":"最高","Minimal":"最简","Planning":"规划模式","Plan mode":"规划模式","Plan":"订阅方案","Agent":"智能体","Chat":"对话","Reasoning":"推理强度","Reasoning Effort":"推理深度","Thinking Effort":"思考深度","Thinking Budget":"思考预算","Voice":"语音","Dictate":"语音听写","Attach files":"添加附件","Add context":"添加上下文","Mention":"引用","Queue message":"加入排队","Global Settings":"全局设置","Project Settings":"项目设置","Project-Level Settings":"项目级设置","Global":"全局","Built-in":"内置","Custom":"自定义","General":"通用设置","Appearance":"外观设置","Theme":"主题模式","Theme Mode":"主题模式","Color Theme":"配色主题","Light":"浅色","Dark":"深色","System":"跟随系统","Conversation Width":"对话宽度","Compact":"压缩","Compact conversation":"压缩对话上下文","Compact context":"压缩上下文","Compact history":"压缩历史上下文","Compact mode":"紧凑模式","Standard":"标准","Wide":"宽屏","Full":"全宽","Full Width":"全宽","Font Size":"字体大小","Model Selection":"模型选择","Models":"模型与用量","Models & Usage":"模型与用量","Model":"模型","Default Model":"默认模型","Permissions":"权限管理","Agent Permissions":"智能体权限","Security":"安全设置","Privacy":"隐私设置","Tool Execution Policy":"工具执行策略","Auto-Execution Policy":"自动执行策略","Always Proceed":"始终自动执行","Request Review":"执行前询问确认","Strict":"严格限制","Proceed in Sandbox":"沙盒内自动执行","Terminal Sandbox":"终端沙盒","Sandbox Mode":"沙盒模式","Sandbox":"沙盒","Non-Workspace File Access":"工作区外文件访问","File Access Policy":"文件访问策略","Internet Access Policy":"网络访问策略","Network":"网络设置","Permission Grants":"权限授予清单","Command Allowlist":"命令白名单","Command Denylist":"命令黑名单","Browser Allowlist":"浏览器域名白名单","Notifications":"通知提醒","Notification":"通知","Sound":"提示音","App Settings":"应用设置","Keep computer awake":"任务运行期间防止休眠","Run in background":"允许后台运行","Auto-check for updates":"自动检查更新","Check for updates":"检查更新","Updates":"软件更新","About":"关于","Account":"账号","Accounts":"已连接账号","Connected Accounts":"已连接账号","Billing":"账单与配额","Usage":"用量统计","View Usage":"查看官方用量","Keyboard Shortcuts":"快捷键","Shortcuts":"快捷键","Always On":"始终启用","Model Decision":"由模型按需触发","On Demand":"按需加载","Create Plugin":"创建插件","Create Skill":"创建技能","Create Rule":"创建规则","New Rule":"新建规则","New Skill":"新建技能","New Plugin":"新建插件","Add MCP Server":"添加 MCP 服务","Send":"发送","Stop":"停止","Cancel":"取消","Confirm":"确认","Save":"保存","Saved":"已保存","Apply":"应用","Reset":"重置","Restore":"恢复","Retry":"重试","Regenerate":"重新生成","Copy":"复制","Copy message":"复制消息","Copy code":"复制代码","Copied":"已复制","Copied!":"已复制","Rename":"重命名","Pin":"置顶","Unpin":"取消置顶","Star":"标星","Unstar":"取消标星","Archive":"归档","Unarchive":"取消归档","Delete":"删除","Delete Conversation":"删除对话","Remove":"移除","Close":"关闭","Open":"打开","Expand":"展开","Collapse":"收起","Show more":"展开更多","Show less":"收起","View all":"查看全部","See all":"查看全部","Enable":"启用","Enabled":"已启用","Disable":"停用","Disabled":"已停用","Install":"安装","Installed":"已安装","Uninstall":"卸载","Update":"更新","Upgrade":"升级","Search":"搜索","Filter":"筛选","Sort":"排序","Refresh":"刷新","Accept":"接受","Reject":"拒绝","Allow":"允许","Allow once":"仅本次允许","Always allow":"始终允许","Deny":"拒绝","Ask":"每次询问","Proceed":"继续执行","Approve":"批准","Attach":"添加附件","Upload":"上传","Download":"下载","Export":"导出","Import":"导入","Share":"分享","Create":"创建","Add":"添加","Done":"完成","Back":"返回","Next":"下一步","Previous":"上一步","Continue":"继续","Skip":"跳过","Learn more":"了解更多","Details":"详情","More":"更多","More options":"更多选项","Ready":"就绪","Agent Ready":"智能体就绪","Thinking":"思考中","Thinking...":"思考中...","Thought":"思考过程","Working":"执行中","Working...":"执行中...","Running":"运行中","Completed":"已完成","Finished":"已完成","Failed":"失败","Error":"错误","Warning":"警告","Waiting":"等待中","Queued":"排队中","Paused":"已暂停","Stopped":"已停止","Cancelled":"已取消","Canceled":"已取消","Pending":"待处理","In Progress":"进行中","Checks Passed":"检查通过","Sidebar":"侧边栏","Display Options":"显示选项","Create New Project":"创建新项目","Project options":"项目选项","New Conversation in Project":"在项目中新建对话","Archive conversation":"归档对话","Pin conversation":"置顶对话","Breadcrumb":"路径导航","More actions":"更多操作","Toggle Overview Panel":"切换总览面板","Conversation turns":"对话轮次","Load older messages":"加载更早消息","Conversation Log":"对话记录","Agent said":"智能体回复","You said":"你的消息","Response actions":"回复操作","Good response":"赞一下","Bad response":"踩一下","Undo to this point":"撤销到此节点","Agent working":"智能体执行中","Message input":"消息输入框","Explored file":"已查阅文件","Show thinking":"展开思考过程","Hide thinking":"收起思考过程","Thinking process":"思考过程","Show plan":"查看计划","Hide plan":"收起计划","Show steps":"展开步骤","Hide steps":"收起步骤","Ran command":"已运行命令","Running command":"正在运行命令","Command output":"命令输出","Edited file":"已编辑文件","Created file":"已创建文件","Deleted file":"已删除文件","Read file":"已读取文件","Searched web":"已搜索网页","Searching web":"正在搜索网页","Connected":"已连接","Disconnected":"未连接","Connecting...":"连接中...","Loading...":"加载中...","Application":"应用设置","Not in Project":"未归属项目","Give Feedback":"提交反馈","Developer":"开发者","Manage your plan, credentials, and general preferences.":"管理你的订阅方案、账号凭据与通用偏好。","Configure agent execution, queued message delivery, and permissions.":"配置智能体执行方式、排队消息发送策略与操作权限。","Interface Layout":"界面布局","Knowledge Work":"知识工作模式","Simplified interface for research, writing, and everyday tasks.":"精简界面，适合资料调研、内容写作与日常任务。","Software Engineering":"软件工程模式","Full interface for coding, developer tools, and managing agents.":"完整界面，适合代码开发、调试工具与多智能体协作。","Configure what the agent can do in local and remote conversations.":"配置智能体在本地与远程对话中可执行的操作权限。","This computer":"本机环境","Controls the actions the agent can take.":"控制智能体在当前电脑上可执行的操作。","Remote":"远程环境","Controls permissions for remote conversations.":"控制智能体在远程会话中的执行权限。","Turbo":"极速模式","Advanced":"高级选项","Advanced Settings":"高级设置","Input Box":"输入框设置","Queued messages":"排队消息","Configure when follow-up messages are sent.":"配置追问消息的发送时机。","Queue":"排队发送","Send Immediately":"立即发送","Send message":"发送快捷键","Choose which key sends a message in the chat composer.":"选择在对话输入框中触发发送的按键。","Voice mode":"语音模式","Voice Mode":"语音模式","The voice used in Voice mode. Powered by Gemini Live.":"语音模式下使用的朗读音色，由 Gemini Live 驱动。","Not set":"未设置","Change":"更改","Change…":"更改…","Microphone":"麦克风","Input device for voice mode and dictation.":"用于语音模式与语音听写的输入设备。","System default":"系统默认","Volume":"音量","How loud Antigravity's voice is.":"调整 Antigravity 的语音播报音量。","Enable telemetry":"启用使用数据遥测","When toggled on, Antigravity collects usage data to help Google enhance performance and features.":"开启后，Antigravity 将收集匿名使用数据以帮助 Google 改进性能与功能。","Marketing emails":"接收产品更新邮件","Receive product updates, tips, and promotions from Google Antigravity via email.":"通过电子邮件接收 Google Antigravity 的更新动态、使用技巧与活动资讯。","Email":"电子邮箱","Remote Agents Data":"远程智能体数据","Delete all Remote Agents data":"删除全部远程智能体数据","Permanently delete your remote conversations, projects, scheduled tasks, connected plugins and settings. Data in the desktop app and your Google account are not affected.":"永久删除云端远程对话、项目、定时任务、已连接插件与配置，不影响本机桌面端数据与 Google 账号。","Delete All Data":"删除全部数据","By using this app, you agree to its":"使用本应用即表示你同意其","Terms of Service":"服务条款","Manage your model quota and credits.":"管理你的模型配额与 AI 额度点数。","Your plan:":"当前方案：","Your plan: Google AI Pro":"当前方案：Google AI Pro","Your plan: Google AI Ultra":"当前方案：Google AI Ultra","You can upgrade to a Google AI Ultra plan to receive higher rate limits.":"升级至 Google AI Ultra 方案可获得更高的调用配额上限。","Model Credits":"模型额度点数","Enable AI credit overages":"启用 AI 点数超额抵扣","When toggled on, Antigravity will use your AI credits to fulfill model requests once you're out of model quota. Antigravity will always use your model quota first before using AI credits.":"开启后，当常规模型配额用尽时自动使用 AI 点数继续响应请求；系统始终优先消耗常规模型配额。","Orchestrator Settings":"编排器模型设置","Choose the models Orchestrator uses. A larger, smarter orchestrator model with a faster, cheaper executor gives high quality for fewer tokens.":"自定义编排器所用模型：以旗舰主力模型统筹规划，搭配高速低耗执行模型，以更少 Token 获得更高质量。","Orchestrator Model":"编排器主模型","Plans the work, makes design decisions, and reviews the result. Pick a top-tier model. You can also pick one per conversation from the Orchestrator row in the model menu.":"负责拆解任务、架构决策与结果验收，建议选择旗舰级模型；也可在模型菜单的编排器栏按会话单独指定。","Executor Model":"执行器模型","Carries out the plan: searches, edits, builds, and tests. Pick a faster, cheaper model.":"负责执行具体步骤：代码检索、文件编辑、构建与测试，建议选择更快速经济的模型。","Gemini Models":"Gemini 模型额度","Claude and GPT models":"Claude 与 GPT 模型额度","Weekly Limit Remaining":"本周剩余配额","Five Hour Limit Remaining":"5 小时剩余配额","Weekly limit":"每周额度","5h limit":"5 小时额度","Configure the agent's visual theme and display preferences.":"配置界面视觉主题与对话显示偏好。","Conversation steps":"对话步骤展示","Choose how much detail is shown during a conversation.":"选择对话执行过程中展示的步骤详细程度。","Default":"默认","Verbose":"详细","Contrast":"对比度","Strong":"增强","Font":"字体","Light Theme":"浅色主题","Dark Theme":"深色主题","Preset":"预设","Default Light":"默认浅色","Default Dark":"默认深色","Background":"背景色","Foreground":"前景色","Accent":"强调色","Code Preview":"代码预览","Manage Antigravity app settings.":"管理 Antigravity 桌面端应用行为与远程控制。","Prevent sleep":"防止系统休眠","Prevent the computer from sleeping while the app is running.":"应用运行期间阻止电脑自动进入休眠状态。","Keep in menu bar":"常驻系统托盘","Keep the app accessible from the menu bar and running in the background when all windows are closed.":"关闭所有窗口后仍保留在系统托盘并维持后台运行。","Remote Control":"远程控制","Enable Remote Control":"启用远程控制","Work with local agents from another device.":"允许从其他设备连接并控制本机智能体。","Device name":"设备名称","Scan the code to open this device in Remote Control, or":"扫码在远程控制端打开此设备，或","copy link":"复制链接","Notification settings":"系统通知设置","To modify notification settings, open your operating system's system preferences.":"如需调整通知权限，请打开操作系统的系统通知设置。","Open System Preferences":"打开系统偏好设置","Version":"版本信息","App version":"应用版本","Manage your notification preferences.":"管理智能体任务完成的提醒与提示音。","Enable notifications for agent":"启用智能体系统通知","Show system notifications when your action is needed or the agent finishes.":"当需要你确认或任务完成时弹出系统通知。","Enable sounds for agent":"启用智能体提示音","Play a sound when your action is needed or the agent finishes.":"当需要你确认或任务完成时播放提示音。","Set the volume of agent sounds.":"调整智能体提示音的音量大小。","Configure default behaviors, skills, and MCP servers.":"配置默认行为规则、技能与 MCP 服务。","Token Usage":"Token 占用分布","The breakdown below shows token usage from customizations like rules, skills, and MCP. If a budget is exceeded, large rules are demoted to path pointers and large customizations are excluded automatically.":"下方展示了规则、技能与 MCP 等扩展项的 Token 占用；超出预算时，超大规则将降级为路径引用，超大扩展会自动排除。","Other Customizations":"其他自定义扩展","Build With Google plugins":"Build With Google 官方插件","Browse and enable plugins from the Build With Google catalog.":"浏览并启用 Build With Google 官方扩展目录中的插件。","Customize":"自定义配置","Configure built-in browser, link opening, and browser subagent preferences.":"配置内置浏览器、链接打开方式与浏览器子智能体策略。","Built-in Browser":"内置浏览器","Open links in":"默认链接打开方式","Choose where links open by default when clicked.":"选择点击网页链接时默认使用的浏览器。","External Browser":"系统外部浏览器","Download location":"下载保存位置","Folder where files downloaded in the built-in browser are saved.":"内置浏览器下载文件的默认保存文件夹。","Browsing history":"浏览历史记录","Clear visited URLs and autocomplete suggestions from the built-in browser.":"清除内置浏览器中已访问的网址与自动补全建议。","Clear":"清除","Browser Subagent":"浏览器子智能体","Browser actuation rules":"浏览器操作域名规则","Configure allowed and denied URLs for the browser subagent. It runs in the built-in browser, so no separate browser install is needed.":"配置浏览器子智能体允许或禁止访问的网址；其直接运行于内置浏览器中，无需单独安装浏览器。","Keyboard shortcuts for quick navigation and control.":"常用键盘快捷键一览，用于快速导航与控制。","Navigation":"窗口与导航","Conversation":"对话与输入","Layout Controls":"布局与面板控制","Open Conversation Picker":"打开对话切换器","Open File Search":"打开文件搜索","Open Command Palette":"打开命令面板","Close Tab":"关闭标签页","Go Back":"后退","Go Forward":"前进","New Tab":"新建标签页","Reopen Closed Tab":"重新打开已关闭标签页","Select Previous Conversation":"切换至上一条对话","Select Next Conversation":"切换至下一条对话","Move Conversation Up":"上移对话位置","Move Conversation Down":"下移对话位置","Previous Side Panel Tab":"上一侧边面板标签","Next Side Panel Tab":"下一侧边面板标签","Open Keyboard Shortcuts":"打开快捷键列表","Open Settings":"打开系统设置","Focus Input":"聚焦输入框","Submit Prompt (Alternate to Enter)":"备用发送快捷键","Enter always submits. This adds a second shortcut.":"Enter 键始终可发送，此处额外提供一个备用发送快捷键。","Jump to Previous Prompt":"跳至上一条提问","Jump to Next Prompt":"跳至下一条提问","Cancel Generation":"中断生成","Toggle Model Selector":"打开模型选择器","Toggle Project Selector":"打开项目选择器","Toggle Environment Selector":"切换运行环境","Toggle Voice Recording":"开始 / 停止语音录制","Mute Voice Mic":"静音麦克风","Mute Voice Speaker":"静音语音播报","Find in Conversation":"在当前对话中查找","Find in Pane":"在当前面板中查找","Add to Chat/Quote":"引用到对话","Comment on Selection":"对选中内容批注","Side Question Selection":"就选中内容侧边追问","Split Conversation Horizontally":"水平分屏对话","Split Conversation Vertically":"垂直分屏对话","Pin / Unpin Conversation":"置顶 / 取消置顶对话","Archive This Conversation":"归档当前对话","Toggle Side Panel":"切换侧边面板","Toggle Maximize Side Panel":"最大化 / 还原侧边面板","Toggle Terminal":"切换终端面板","Split Terminal":"拆分终端","New Terminal Tab":"新建终端标签","Terminal: Add to Chat":"终端：发送选中内容到对话","Terminal: Select All":"终端：全选","Feedback Type":"反馈类型","Bug Report":"问题报告","Feature Request":"功能建议","Auth and Billing":"账号与计费","Remote Control Issue":"远程控制问题","General Feedback":"常规反馈","Description":"详细描述","Please describe the issue in detail. The more actionable your feedback, the quicker our team can address your request. Some helpful information includes:":"请详细描述遇到的问题，信息越具体，团队越能快速定位处理。建议补充以下信息：","Steps to reproduce the issue":"复现问题的具体步骤","Expected behavior":"预期结果","Actual behavior":"实际表现","Any error messages":"相关报错信息","Any relevant information":"其他补充背景","Steps to Reproduce":"复现步骤","Attach a screenshot (optional)":"附加截图（可选）","Attach Antigravity server logs":"附带 Antigravity 服务日志","Submit":"提交反馈","Visit":"访问","Legal Help":"法律帮助中心","to ask for content changes for legal reasons.":"以提交法律相关内容变更申请。","Developer-only tools. These settings do not affect other users.":"仅供开发者使用的调试工具，不影响普通用户。","Voice engine":"语音引擎","Whatever the voice-engine-addr flag serves you.":"使用启动参数 voice-engine-addr 指定的语音引擎地址。"}};

  if (window.__AGY_THEME_SUITE__ && typeof window.__AGY_THEME_SUITE__.destroy === 'function') {
    try {
      window.__AGY_THEME_SUITE__.destroy({ preserveState: true });
    } catch (_) {}
  }
  document.documentElement.removeAttribute('data-agy-theme');

  if (!window.__AGY_ORIG_META__) {
    const html = document.documentElement;
    const cs = getComputedStyle(html);
    const sampleBg = (cs.getPropertyValue('--background') || '').trim();
    let tokenFormat = 'direct';
    if (/^\d+(\.\d+)?\s+\d+(\.\d+)?%\s+\d+(\.\d+)?%$/.test(sampleBg)) {
      tokenFormat = 'hsl-channels';
    } else if (/^\d+\s+\d+\s+\d+$/.test(sampleBg)) {
      tokenFormat = 'rgb-channels';
    }
    window.__AGY_ORIG_META__ = {
      hadDark: html.classList.contains('dark'),
      hadLight: html.classList.contains('light'),
      origDataTheme: html.getAttribute('data-theme'),
      tokenFormat,
    };
  }
  const ORIG_META = window.__AGY_ORIG_META__;

  // ---------------- 原生 CDP 桥接 Promise 通信 ----------------
  const bridgePending = new Map();
  let bridgeSeq = 1;

  window.__AGY_BRIDGE_RESOLVE__ = function (reqId, result) {
    const entry = bridgePending.get(reqId);
    if (!entry) return;
    bridgePending.delete(reqId);
    clearTimeout(entry.timer);
    entry.resolve(result);
  };

  function hasNativeBridge() {
    return typeof window.__agyNativeBridge === 'function';
  }

  function callNativeBridge(action, extraPayload) {
    return new Promise((resolve) => {
      if (!hasNativeBridge()) {
        resolve({ ok: false, error: '本地桥接未连接（请确认后台美化守护进程正在运行）' });
        return;
      }
      const reqId = 'agy_' + Date.now() + '_' + (bridgeSeq++);
      const timer = setTimeout(() => {
        bridgePending.delete(reqId);
        resolve({ ok: false, error: '本地桥接响应超时' });
      }, 8000);
      bridgePending.set(reqId, { resolve, timer });
      try {
        const body = typeof extraPayload === 'string'
          ? { reqId, action, path: extraPayload }
          : Object.assign({ reqId, action }, extraPayload || {});
        window.__agyNativeBridge(JSON.stringify(body));
      } catch (err) {
        bridgePending.delete(reqId);
        clearTimeout(timer);
        resolve({ ok: false, error: err && err.message ? err.message : String(err) });
      }
    });
  }

  // ---------------- 颜色通道转换与 70+ 真实变量 + 光学 CSS 编译 ----------------
  function hexToHslChannels(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return (Math.round(h * 10) / 10) + ' ' + (Math.round(s * 1000) / 10) + '% ' + (Math.round(l * 1000) / 10) + '%';
  }

  function hexToRgbChannels(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return parseInt(clean.slice(0, 2), 16) + ' ' + parseInt(clean.slice(2, 4), 16) + ' ' + parseInt(clean.slice(4, 6), 16);
  }

  function formatToken(val) {
    if (ORIG_META.tokenFormat === 'hsl-channels') return hexToHslChannels(val) || val;
    if (ORIG_META.tokenFormat === 'rgb-channels') return hexToRgbChannels(val) || val;
    return val;
  }

  function compileThemeCss(state) {
    if (!state.theme || state.theme === 'native' || !PAYLOAD.themes[state.theme]) {
      return '';
    }
    const theme = PAYLOAD.themes[state.theme];
    const font = PAYLOAD.fonts[state.font] || PAYLOAD.fonts.sarasa;
    const radius = PAYLOAD.radii[state.radius] || PAYLOAD.radii.balanced;
    const scalePct = PAYLOAD.scales.includes(String(state.scale)) ? Number(state.scale) : 100;
    const t = theme.tokens;
    const sel = 'html[' + ATTR_THEME + '="' + theme.id + '"]';
    const optCss = (PAYLOAD.opticalPageCss[theme.id] && PAYLOAD.opticalPageCss[theme.id][state.optical]) || '';

    const varDecls = [
      '--background: ' + formatToken(t.background) + ' !important;',
      '--color-background: ' + formatToken(t.background) + ' !important;',
      '--content: ' + formatToken(t.content) + ' !important;',
      '--shell: ' + formatToken(t.shell) + ' !important;',
      '--shell-canvas: ' + formatToken(t.background) + ' !important;',
      '--sidebar: ' + formatToken(t.sidebar) + ' !important;',
      '--color-sidebar: ' + formatToken(t.sidebar) + ' !important;',
      '--sidebar-background: ' + formatToken(t.sidebar) + ' !important;',
      '--sidebar-muted: ' + t.sidebarMuted + ' !important;',
      '--color-sidebar-muted: ' + t.sidebarMuted + ' !important;',
      '--sidebar-secondary: ' + t.sidebarSecondary + ' !important;',
      '--color-sidebar-secondary: ' + t.sidebarSecondary + ' !important;',
      '--sidebar-foreground: ' + formatToken(t.foreground) + ' !important;',
      '--sidebar-primary: ' + formatToken(t.primary) + ' !important;',
      '--sidebar-primary-foreground: ' + formatToken(t.primaryForeground) + ' !important;',
      '--sidebar-accent: ' + formatToken(t.accent) + ' !important;',
      '--sidebar-accent-foreground: ' + formatToken(t.accentForeground) + ' !important;',
      '--sidebar-border: ' + t.border + ' !important;',
      '--sidebar-ring: ' + formatToken(t.ring) + ' !important;',
      '--onyx-frame: ' + formatToken(t.onyxFrame) + ' !important;',
      '--onyx-raised: ' + formatToken(t.onyxRaised) + ' !important;',
      '--onyx-well: ' + t.onyxWell + ' !important;',
      '--onyx-selected: ' + formatToken(t.onyxSelected) + ' !important;',
      '--onyx-key: ' + formatToken(t.onyxKey) + ' !important;',
      '--glass: ' + t.glass + ' !important;',
      '--glass-border: ' + t.glassBorder + ' !important;',
      '--glass-highlight: ' + t.glassHighlight + ' !important;',
      '--scrim: ' + t.scrim + ' !important;',
      '--card: ' + formatToken(t.card) + ' !important;',
      '--color-card: ' + formatToken(t.card) + ' !important;',
      '--card-foreground: ' + formatToken(t.foreground) + ' !important;',
      '--popover: ' + formatToken(t.popover) + ' !important;',
      '--popover-foreground: ' + formatToken(t.foreground) + ' !important;',
      '--muted: ' + t.muted + ' !important;',
      '--color-muted: ' + t.muted + ' !important;',
      '--muted-foreground: ' + formatToken(t.mutedForeground) + ' !important;',
      '--color-muted-foreground: ' + formatToken(t.mutedForeground) + ' !important;',
      '--placeholder: ' + formatToken(t.placeholder) + ' !important;',
      '--color-placeholder: ' + formatToken(t.placeholder) + ' !important;',
      '--foreground: ' + formatToken(t.foreground) + ' !important;',
      '--color-foreground: ' + formatToken(t.foreground) + ' !important;',
      '--border: ' + t.border + ' !important;',
      '--color-border: ' + t.border + ' !important;',
      '--card-border: ' + t.cardBorder + ' !important;',
      '--color-card-border: ' + t.cardBorder + ' !important;',
      '--input: ' + formatToken(t.input) + ' !important;',
      '--ring: ' + formatToken(t.ring) + ' !important;',
      '--focus-ring-color: ' + t.focusRing + ' !important;',
      '--focus-ring-offset-color: ' + t.focusRingOffset + ' !important;',
      '--primary: ' + formatToken(t.primary) + ' !important;',
      '--color-primary: ' + formatToken(t.primary) + ' !important;',
      '--primary-foreground: ' + formatToken(t.primaryForeground) + ' !important;',
      '--color-primary-foreground: ' + formatToken(t.primaryForeground) + ' !important;',
      '--cta: ' + formatToken(t.cta) + ' !important;',
      '--cta-foreground: ' + formatToken(t.ctaForeground) + ' !important;',
      '--secondary: ' + t.secondary + ' !important;',
      '--color-secondary: ' + t.secondary + ' !important;',
      '--secondary-foreground: ' + formatToken(t.secondaryForeground) + ' !important;',
      '--color-secondary-foreground: ' + formatToken(t.secondaryForeground) + ' !important;',
      '--accent: ' + formatToken(t.accent) + ' !important;',
      '--accent-foreground: ' + formatToken(t.accentForeground) + ' !important;',
      '--link: ' + formatToken(t.link) + ' !important;',
      '--color-link: ' + formatToken(t.link) + ' !important;',
      '--home-glow: ' + t.homeGlow + ' !important;',
      '--code-foreground: ' + formatToken(t.codeFg) + ' !important;',
      '--color-code: ' + formatToken(t.codeFg) + ' !important;',
      '--code-background: ' + formatToken(t.codeBg) + ' !important;',
      '--editor-code-block-background: ' + formatToken(t.editorCodeBg) + ' !important;',
      '--editor-line-number-foreground: ' + formatToken(t.editorLineNumber) + ' !important;',
      '--color-editorLineNumber-foreground: ' + formatToken(t.editorLineNumber) + ' !important;',
      '--editor-selection-background: ' + t.selection + ' !important;',
      '--color-selection-background: ' + t.selection + ' !important;',
      '--editor-diff-inserted-line-background: ' + t.diffInsertLine + ' !important;',
      '--color-diffEditor-insertedLineBackground: ' + t.diffInsertLine + ' !important;',
      '--editor-diff-inserted-text-background: ' + t.diffInsertText + ' !important;',
      '--color-diffEditor-insertedTextBackground: ' + t.diffInsertText + ' !important;',
      '--editor-diff-removed-line-background: ' + t.diffRemoveLine + ' !important;',
      '--color-diffEditor-removedLineBackground: ' + t.diffRemoveLine + ' !important;',
      '--editor-diff-removed-text-background: ' + t.diffRemoveText + ' !important;',
      '--color-diffEditor-removedTextBackground: ' + t.diffRemoveText + ' !important;',
      '--success: ' + formatToken(t.success) + ' !important;',
      '--color-success: ' + formatToken(t.success) + ' !important;',
      '--warning: ' + formatToken(t.warning) + ' !important;',
      '--color-warning: ' + formatToken(t.warning) + ' !important;',
      '--error: ' + formatToken(t.error) + ' !important;',
      '--color-error: ' + formatToken(t.error) + ' !important;',
      '--destructive: ' + formatToken(t.error) + ' !important;',
      '--destructive-foreground: ' + formatToken(t.primaryForeground) + ' !important;',
      '--shadow-sm: ' + t.shadowSm + ' !important;',
      '--shadow-md: ' + t.shadowMd + ' !important;',
      '--shadow-lg: ' + t.shadowLg + ' !important;',
      '--chart-1: ' + formatToken(t.chart1) + ' !important;',
      '--chart-2: ' + formatToken(t.chart2) + ' !important;',
      '--chart-3: ' + formatToken(t.chart3) + ' !important;',
      '--chart-4: ' + formatToken(t.chart4) + ' !important;',
      '--chart-5: ' + formatToken(t.chart5) + ' !important;',
      '--chart-6: ' + formatToken(t.chart6) + ' !important;',
      '--font-sans: ' + font.sans + ' !important;',
      '--default-font-family: ' + font.sans + ' !important;',
      '--font-mono: ' + font.mono + ' !important;',
      '--default-mono-font-family: ' + font.mono + ' !important;',
      '--editor-font-family: ' + font.mono + ' !important;',
      '--radius: ' + radius.md + ' !important;',
      '--agy-font-sans: ' + font.sans + ';',
      '--agy-font-mono: ' + font.mono + ';',
      '--agy-radius-sm: ' + radius.sm + ';',
      '--agy-radius-md: ' + radius.md + ';',
      '--agy-radius-lg: ' + radius.lg + ';',
      '--agy-radius-xl: ' + radius.xl + ';',
      '--agy-shadow: ' + t.shadow + ';',
    ].join('\n  ');

    return [
      ':root, ' + sel + ', ' + sel + '.dark, ' + sel + '.light, ' + sel + ' body, ' + sel + ' body[data-agy-theme], ' + sel + ' .agy-shell, ' + sel + ' .agy-inset-shell, ' + sel + ' .agy-sheet, ' + sel + ' .surface-opaque, ' + sel + ' [data-theme] {',
      '  color-scheme: ' + theme.mode + ' !important;',
      '  ' + varDecls,
      '}',
      sel + ' { font-size: ' + scalePct + '%; }',
      sel + ', ' + sel + ' body {',
      '  background-color: ' + t.background + ' !important;',
      '  color: ' + t.foreground + ' !important;',
      '  font-family: var(--agy-font-sans) !important;',
      '  -webkit-font-smoothing: antialiased;',
      '  text-rendering: optimizeLegibility;',
      '  transition: background-color 220ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms ease;',
      '}',
      sel + ' code, ' + sel + ' pre, ' + sel + ' kbd, ' + sel + ' samp, ' + sel + ' .font-mono, ' + sel + ' .monaco-editor, ' + sel + ' .xterm {',
      '  font-family: var(--agy-font-mono) !important;',
      '}',
      sel + ' ::selection { background: ' + t.selection + '; color: inherit; }',
      sel + ' ::-webkit-scrollbar { width: 7px; height: 7px; }',
      sel + ' ::-webkit-scrollbar-track { background: transparent; }',
      sel + ' ::-webkit-scrollbar-thumb { background: ' + t.scrollThumb + '; border-radius: 999px; }',
      sel + ' ::-webkit-scrollbar-thumb:hover { background: ' + t.scrollThumbHover + '; }',
      (PAYLOAD.coreLayoutCss && PAYLOAD.coreLayoutCss[theme.id]) || '',
      theme.extraCss || '',
      optCss,
    ].join('\n');
  }

  // ---------------- 状态持久化 ----------------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('agy-theme-suite:v2') || localStorage.getItem('agy-theme-suite:v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          theme: (parsed.theme === 'native' || PAYLOAD.themes[parsed.theme]) ? parsed.theme : PAYLOAD.defaults.theme,
          langZh: typeof parsed.langZh === 'boolean' ? parsed.langZh : PAYLOAD.defaults.langZh,
          htmlPreview: typeof parsed.htmlPreview === 'boolean' ? parsed.htmlPreview : PAYLOAD.defaults.htmlPreview,
          optical: ['off', 'soft', 'immersive'].includes(parsed.optical) ? parsed.optical : PAYLOAD.defaults.optical,
          showVial: typeof parsed.showVial === 'boolean' ? parsed.showVial : PAYLOAD.defaults.showVial,
          codeFold: typeof parsed.codeFold === 'boolean' ? parsed.codeFold : PAYLOAD.defaults.codeFold,
          autoFollowSystem: typeof parsed.autoFollowSystem === 'boolean' ? parsed.autoFollowSystem : PAYLOAD.defaults.autoFollowSystem,
          lightPair: ['warm-paper', 'frosted-ceramic', 'crimson-ink'].includes(parsed.lightPair) ? parsed.lightPair : PAYLOAD.defaults.lightPair,
          darkPair: ['midnight', 'warm-obsidian', 'storm-glass'].includes(parsed.darkPair) ? parsed.darkPair : PAYLOAD.defaults.darkPair,
          font: PAYLOAD.fonts[parsed.font] ? parsed.font : PAYLOAD.defaults.font,
          radius: PAYLOAD.radii[parsed.radius] ? parsed.radius : PAYLOAD.defaults.radius,
          scale: PAYLOAD.scales.includes(String(parsed.scale)) ? String(parsed.scale) : PAYLOAD.defaults.scale,
          dockCorner: ['bottom-right', 'top-right', 'bottom-left'].includes(parsed.dockCorner)
            ? parsed.dockCorner
            : PAYLOAD.defaults.dockCorner,
          autoUpdate: typeof parsed.autoUpdate === 'boolean' ? parsed.autoUpdate : PAYLOAD.defaults.autoUpdate,
        };
      }
    } catch (_) {}
    return Object.assign({}, PAYLOAD.defaults);
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  let state = loadState();
  let panelOpen = false;
  let vialCardOpen = false;
  let translatedCount = 0;
  let silkEngine = null;

  
  // ---------------- 纯原生 WebGL2 PatternWaves (preset="silk") 丝绸波浪背景引擎 ----------------
  function createSilkWavesEngine(initialOpts) {
    const CANVAS_ID = 'agy-silk-waves-canvas';
    const existing = document.getElementById(CANVAS_ID);
    if (existing) existing.remove();

    const canvas = document.createElement('canvas');
    canvas.id = CANVAS_ID;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:block;pointer-events:none;z-index:0;transition:opacity 320ms ease;';

    const parent = document.body || document.documentElement;
    parent.insertBefore(canvas, parent.firstChild);

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    });

    if (!gl) {
      canvas.remove();
      return { ok: false, setOptions() {}, destroy() {} };
    }

    const passVertex = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

    const fieldFragment = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uSize;
uniform float uDpr;
uniform vec2 uOrigin;
uniform vec2 uPitch;
uniform int uWave;
uniform float uTime;
uniform float uUnit;
uniform vec2 uHeading;
uniform float uAmp;
uniform float uDepth;
uniform vec3 uLight;
uniform float uShine;
uniform float uContrast;
uniform float uInk;
uniform float uOpacity;
uniform int uFade;
uniform float uFadeSize;
uniform float uAppear;
uniform sampler2D tRipple;
uniform float uRipple;
out vec4 fragColor;

const float FOLDS = 5.5;

uvec3 scramble(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  return v;
}

vec3 lattice(vec3 corner) {
  uvec3 h = scramble(uvec3(ivec3(corner) + 4096));
  return vec3(h & 65535u) / 32767.5 - 1.0;
}

float gradientNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = p - i;
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n000 = dot(lattice(i), f);
  float n100 = dot(lattice(i + vec3(1.0, 0.0, 0.0)), f - vec3(1.0, 0.0, 0.0));
  float n010 = dot(lattice(i + vec3(0.0, 1.0, 0.0)), f - vec3(0.0, 1.0, 0.0));
  float n110 = dot(lattice(i + vec3(1.0, 1.0, 0.0)), f - vec3(1.0, 1.0, 0.0));
  float n001 = dot(lattice(i + vec3(0.0, 0.0, 1.0)), f - vec3(0.0, 0.0, 1.0));
  float n101 = dot(lattice(i + vec3(1.0, 0.0, 1.0)), f - vec3(1.0, 0.0, 1.0));
  float n011 = dot(lattice(i + vec3(0.0, 1.0, 1.0)), f - vec3(0.0, 1.0, 1.0));
  float n111 = dot(lattice(i + vec3(1.0, 1.0, 1.0)), f - vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z
  );
}

float surface(vec2 p, float t) {
  vec2 side = vec2(-uHeading.y, uHeading.x);
  float u = dot(p, uHeading);
  float v = dot(p, side);
  float bend = gradientNoise(vec3(v * 0.85, u * 0.3, t * 0.05)) * 1.7 + 0.4 * sin(v * 1.6 + t * 0.2);
  float phase = u * FOLDS + bend - t * 0.45;
  float swell = 0.6 + 0.4 * gradientNoise(vec3(u * 0.55 + 3.0, v * 0.45, t * 0.04));
  float fold = sin(phase) + 0.32 * sin(2.0 * phase + 1.3);
  float ripple = 0.16 * sin(u * FOLDS * 2.5 + bend * 1.9 - t * 0.9 + 2.1);
  return (fold + ripple) * swell;
}

float heightAt(vec2 css) {
  float h = surface((css - 0.5 * uSize) / uUnit, uTime) * uAmp;
  if (uRipple > 0.0) h += texture(tRipple, css / uSize).r * uRipple;
  return h;
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 center = uOrigin + (cell + 0.5) * uPitch;
  vec2 css = center / uDpr;
  vec2 uv = css / uSize;
  float e = max(uPitch.y / uDpr, 4.0);
  float h = heightAt(css);
  float hx = (heightAt(css + vec2(e, 0.0)) - heightAt(css - vec2(e, 0.0))) / (2.0 * e);
  float hy = (heightAt(css + vec2(0.0, e)) - heightAt(css - vec2(0.0, e))) / (2.0 * e);
  vec2 grad = vec2(hx, hy) * uUnit * uDepth * 0.4;
  vec3 n = normalize(vec3(-grad, 1.0));

  float diffuse = clamp(dot(n, uLight), 0.0, 1.0);
  vec3 halfway = normalize(uLight + vec3(0.0, 0.0, 1.0));
  float spec = pow(clamp(dot(n, halfway), 0.0, 1.0), 160.0) * uShine * 1.15;
  float hollow = 0.7 + 0.3 * clamp(h * 0.5 + 0.5, 0.0, 1.0);
  float tone = clamp(diffuse * hollow * 0.78 + spec, 0.0, 1.0);
  tone = clamp((tone - 0.42) * uContrast + 0.42, 0.0, 1.0);

  float level = pow(tone, 2.2);
  float emphasis = clamp(spec * 1.6, 0.0, 1.0);

  float fade = 1.0;
  vec2 c = uv * 2.0 - 1.0;
  if (uFade == 1) {
    fade = 1.0 - smoothstep(1.0 - uFadeSize, 1.18, length(c));
  } else if (uFade == 2) {
    // 中心阅读静谧场：中间正文阅读列自动压暗至极柔底韵（约 4.5%），两侧留白区优雅舒展呈现银白丝绸波浪
    float calmCenter = smoothstep(0.22, 0.58, abs(c.x));
    float outerSoft = 1.0 - smoothstep(0.98, 1.32, length(c));
    fade = mix(0.045, 1.0, calmCenter) * outerSoft;
  }

  float reach = length(css - 0.5 * uSize) / max(0.5 * length(uSize), 1.0);
  float appear = smoothstep(reach - 0.05, reach + 0.3, uAppear * 1.35);

  float alpha = uOpacity * fade * appear * (0.22 + 0.78 * level);
  float lift = clamp(h * uDepth * 0.42, -0.48, 0.48);
  fragColor = vec4(level, alpha, emphasis, lift + 0.5);
}`;

    const rippleFragment = `#version 300 es
precision highp float;
uniform sampler2D tState;
uniform vec2 uTexel;
uniform vec2 uSize;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform float uRadius;
uniform float uImpulse;
uniform float uDamping;
out vec4 fragColor;

void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec2 state = texture(tState, uv).rg;
  float left = texture(tState, uv - vec2(uTexel.x, 0.0)).r;
  float right = texture(tState, uv + vec2(uTexel.x, 0.0)).r;
  float below = texture(tState, uv - vec2(0.0, uTexel.y)).r;
  float above = texture(tState, uv + vec2(0.0, uTexel.y)).r;
  float next = ((left + right + below + above) * 0.5 - state.g) * uDamping;
  vec2 p = uv * uSize;
  vec2 segment = uTo - uFrom;
  float along = clamp(dot(p - uFrom, segment) / max(dot(segment, segment), 1e-4), 0.0, 1.0);
  float d = length(p - uFrom - segment * along) / uRadius;
  next -= uImpulse * exp(-d * d * 2.0);
  fragColor = vec4(next, state.r, 0.0, 1.0);
}`;

    const markFragment = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D tField;
uniform vec2 uOrigin;
uniform vec2 uPitch;
uniform vec2 uGrid;
uniform float uMarkSize;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec4 uBackground;
out vec4 fragColor;

float coverage(vec2 local, float level) {
  float span = uPitch.y * uMarkSize;
  float area = max(sqrt(level), 0.14);
  return clamp(0.5 - (length(local) - 0.5 * span * area), 0.0, 1.0);
}

void main() {
  vec2 rel = gl_FragCoord.xy - uOrigin;
  vec4 background = vec4(uBackground.rgb * uBackground.a, uBackground.a);
  vec4 ink = vec4(0.0);
  float cx = floor(rel.x / uPitch.x);
  float row = floor(rel.y / uPitch.y);
  if (cx >= 0.0 && cx < uGrid.x) {
    for (int k = -1; k <= 1; k++) {
      float cy = row + float(k);
      if (cy < 0.0 || cy >= uGrid.y) continue;
      vec4 f = texelFetch(tField, ivec2(int(cx), int(cy)), 0);
      if (f.g < 0.002) continue;
      vec2 center = (vec2(cx, cy) + 0.5) * uPitch + vec2(0.0, (f.a - 0.5) * uPitch.y);
      float alpha = coverage(rel - center, f.r) * f.g;
      if (alpha > ink.a) ink = vec4(mix(uColor, uAccent, f.b) * alpha, alpha);
    }
  }
  fragColor = ink + background * (1.0 - ink.a);
}`;

    function compileShader(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    function createProgram(vsSrc, fsSrc) {
      const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
      const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        return null;
      }
      return prog;
    }

    const fieldProg = createProgram(passVertex, fieldFragment);
    const rippleProg = createProgram(passVertex, rippleFragment);
    const markProg = createProgram(passVertex, markFragment);
    if (!fieldProg || !rippleProg || !markProg) {
      canvas.remove();
      return { ok: false, setOptions() {}, destroy() {} };
    }

    // 全屏三角形 VAO
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    for (const p of [fieldProg, rippleProg, markProg]) {
      const loc = gl.getAttribLocation(p, 'position');
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      }
    }

    function makeTexture(w, h, internalFmt, fmt, type, filter) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, w, h, 0, fmt, type, null);
      return tex;
    }

    function makeTarget(w, h, halfFloat) {
      const tex = halfFloat
        ? makeTexture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR)
        : makeTexture(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { fbo, tex, width: w, height: h };
    }

    function freeTarget(t) {
      if (!t) return;
      gl.deleteFramebuffer(t.fbo);
      gl.deleteTexture(t.tex);
    }

    const blankTex = makeTexture(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST);
    gl.bindTexture(gl.TEXTURE_2D, blankTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));

    const floatOk = Boolean(gl.getExtension('EXT_color_buffer_float'));
    let fieldTarget = makeTarget(1, 1, false);
    let ripple = null;

    const uF = {};
    ['uSize','uDpr','uOrigin','uPitch','uWave','uTime','uUnit','uHeading','uAmp','uDepth','uLight','uShine','uContrast','uInk','uOpacity','uFade','uFadeSize','uAppear','tRipple','uRipple'].forEach((k) => { uF[k] = gl.getUniformLocation(fieldProg, k); });
    const uR = {};
    ['tState','uTexel','uSize','uFrom','uTo','uRadius','uImpulse','uDamping'].forEach((k) => { uR[k] = gl.getUniformLocation(rippleProg, k); });
    const uM = {};
    ['tField','uOrigin','uPitch','uGrid','uMarkSize','uColor','uAccent','uBackground'].forEach((k) => { uM[k] = gl.getUniformLocation(markProg, k); });

    const clampNum = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
    const reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let opts = Object.assign({
      opacity: 0.52,
      speed: 0.35,
      interactive: true,
      cursorSize: 50,
      cursorStrength: 0.6,
    }, initialOpts || {});

    let width = 1;
    let height = 1;
    let raf = 0;
    let last = performance.now();
    let time = 0;
    let introClock = 0;
    let alive = true;
    let rippleUntil = 0;
    let rippleLive = false;
    let rippleClock = 0;
    const pointer = { x: 0, y: 0, inside: false, placed: false, lastX: 0, lastY: 0, burst: 0 };

    function rebuildRipple() {
      if (!floatOk) return;
      const w = clampNum(Math.ceil(width / 8), 4, 512);
      const h = clampNum(Math.ceil(height / 8), 4, 512);
      if (ripple && ripple.width === w && ripple.height === h) return;
      if (ripple) {
        freeTarget(ripple.read);
        freeTarget(ripple.write);
      }
      ripple = { width: w, height: h, read: makeTarget(w, h, true), write: makeTarget(w, h, true) };
      rippleLive = false;
    }

    function clearRipple() {
      if (!ripple) return;
      for (const tg of [ripple.read, ripple.write]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, tg.fbo);
        gl.viewport(0, 0, tg.width, tg.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    function applyResize() {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (width * height)));
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      rebuildRipple();
    }

    function stepRipple(dt) {
      rippleClock = Math.min(rippleClock + dt * 60, 4);
      const strength = clampNum(opts.cursorStrength, 0, 1);
      const moved = Math.hypot(pointer.x - pointer.lastX, pointer.y - pointer.lastY);
      let impulse = (pointer.inside ? Math.min(moved / 14, 1) * 0.35 * strength : 0) + pointer.burst * strength;
      pointer.burst = 0;

      gl.useProgram(rippleProg);
      gl.bindVertexArray(vao);
      gl.viewport(0, 0, ripple.width, ripple.height);
      gl.uniform2f(uR.uTexel, 1 / ripple.width, 1 / ripple.height);
      gl.uniform2f(uR.uSize, width, height);
      gl.uniform2f(uR.uFrom, pointer.lastX, height - pointer.lastY);
      gl.uniform2f(uR.uTo, pointer.x, height - pointer.y);
      gl.uniform1f(uR.uRadius, clampNum(opts.cursorSize, 8, 400));
      gl.uniform1f(uR.uDamping, 0.975);
      gl.uniform1i(uR.tState, 0);

      while (rippleClock >= 1) {
        rippleClock -= 1;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, ripple.read.tex);
        gl.uniform1f(uR.uImpulse, impulse);
        gl.bindFramebuffer(gl.FRAMEBUFFER, ripple.write.fbo);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const tmp = ripple.read;
        ripple.read = ripple.write;
        ripple.write = tmp;
        impulse = 0;
      }
      pointer.lastX = pointer.x;
      pointer.lastY = pointer.y;
    }

    function frame(now) {
      raf = 0;
      if (!alive || document.hidden) return;
      const dt = Math.min(0.05, Math.max(1 / 240, (now - last) / 1000));
      last = now;

      const moving = !reducedMotion && opts.speed > 0;
      if (moving) time += dt * opts.speed;
      introClock = !reducedMotion ? Math.min(1, introClock + dt / 1.8) : 1;
      const appear = 1 - Math.pow(1 - clampNum(introClock / 0.75, 0, 1), 3);
      const rise = clampNum((introClock - 0.1) / 0.9, 0, 1);
      const amp = rise * rise * (3 - 2 * rise);

      const rippling = opts.interactive && !reducedMotion && Boolean(ripple) && opts.cursorStrength > 0;
      if (rippling && pointer.inside && !pointer.placed) {
        pointer.lastX = pointer.x;
        pointer.lastY = pointer.y;
        pointer.placed = true;
      }
      if (rippling && (pointer.inside || pointer.burst > 0)) rippleUntil = now + 4500;
      const rippleActive = rippling && now < rippleUntil;
      if (rippleActive && ripple) {
        stepRipple(dt);
        rippleLive = true;
      } else if (rippleLive) {
        clearRipple();
        rippleLive = false;
      }

      const canvasW = canvas.width;
      const canvasH = canvas.height;
      const dpr = canvasW / width;
      const pitchY = Math.max(4, Math.round(9 * dpr));
      const pitchX = pitchY;
      const cols = Math.min(4096, Math.ceil(canvasW / pitchX) + 1);
      const rows = Math.min(4096, Math.ceil(canvasH / pitchY) + 2);
      const ox = Math.floor((canvasW - cols * pitchX) / 2);
      const oy = Math.floor((canvasH - rows * pitchY) / 2);

      if (fieldTarget.width !== cols || fieldTarget.height !== rows) {
        freeTarget(fieldTarget);
        fieldTarget = makeTarget(cols, rows, false);
      }

      const heading = (20 * Math.PI) / 180;
      const lightAngle = (200 * Math.PI) / 180;

      // Pass 1: Field
      gl.useProgram(fieldProg);
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fieldTarget.fbo);
      gl.viewport(0, 0, cols, rows);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, ripple && rippleLive ? ripple.read.tex : blankTex);
      gl.uniform1i(uF.tRipple, 0);
      gl.uniform2f(uF.uSize, width, height);
      gl.uniform1f(uF.uDpr, dpr);
      gl.uniform2f(uF.uOrigin, ox, oy);
      gl.uniform2f(uF.uPitch, pitchX, pitchY);
      gl.uniform1i(uF.uWave, 0);
      gl.uniform1f(uF.uTime, time);
      gl.uniform1f(uF.uUnit, 660);
      gl.uniform2f(uF.uHeading, Math.cos(heading), Math.sin(heading));
      gl.uniform1f(uF.uAmp, amp);
      gl.uniform1f(uF.uDepth, 0.88);
      gl.uniform3f(uF.uLight, Math.cos(lightAngle) * 0.78, Math.sin(lightAngle) * 0.78, 0.62);
      gl.uniform1f(uF.uShine, 0.58);
      gl.uniform1f(uF.uContrast, 1.06);
      gl.uniform1f(uF.uInk, 0);
      gl.uniform1f(uF.uOpacity, clampNum(opts.opacity, 0, 1));
      gl.uniform1i(uF.uFade, typeof opts.fade === 'number' ? opts.fade : 2);
      gl.uniform1f(uF.uFadeSize, 0.58);
      gl.uniform1f(uF.uAppear, appear);
      gl.uniform1f(uF.uRipple, rippleLive ? 0.30 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Pass 2: Halftone Silver Dots
      gl.useProgram(markProg);
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvasW, canvasH);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTarget.tex);
      gl.uniform1i(uM.tField, 0);
      gl.uniform2f(uM.uOrigin, ox, oy);
      gl.uniform2f(uM.uPitch, pitchX, pitchY);
      gl.uniform2f(uM.uGrid, cols, rows);
      gl.uniform1f(uM.uMarkSize, 0.82);
      gl.uniform3f(uM.uColor, 0.82, 0.85, 0.91);
      gl.uniform3f(uM.uAccent, 0.96, 0.97, 1.0);
      gl.uniform4f(uM.uBackground, 0.0, 0.0, 0.0, 1.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (moving || introClock < 1 || rippleActive) {
        raf = requestAnimationFrame(frame);
      }
    }

    function start() {
      if (raf || !alive || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function onMove(e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!pointer.inside) pointer.placed = false;
      pointer.inside = true;
      start();
    }

    function onDown(e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.burst = 1.15;
      start();
    }

    function onLeave() {
      pointer.inside = false;
      pointer.placed = false;
    }

    function onResize() {
      applyResize();
      start();
    }

    function onVis() {
      if (!document.hidden) start();
    }

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('blur', onLeave);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    applyResize();
    start();

    return {
      ok: true,
      setOptions(next) {
        opts = Object.assign(opts, next || {});
        start();
      },
      destroy() {
        alive = false;
        if (raf) cancelAnimationFrame(raf);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown);
        window.removeEventListener('blur', onLeave);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        if (ripple) {
          freeTarget(ripple.read);
          freeTarget(ripple.write);
        }
        freeTarget(fieldTarget);
        gl.deleteTexture(blankTex);
        gl.deleteBuffer(vbo);
        gl.deleteVertexArray(vao);
        gl.deleteProgram(fieldProg);
        gl.deleteProgram(rippleProg);
        gl.deleteProgram(markProg);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        canvas.remove();
      },
    };
  }


  function syncSilkWavesBackground() {
    const shouldRun = state.theme === 'midnight' && state.optical !== 'off';
    if (!shouldRun) {
      if (silkEngine) {
        try { silkEngine.destroy(); } catch (_) {}
        silkEngine = null;
      }
      return;
    }
    const nextOpts = state.optical === 'immersive'
      ? { opacity: 0.44, speed: 0.28, fade: 2, interactive: true, cursorSize: 55, cursorStrength: 0.62 }
      : { opacity: 0.24, speed: 0.18, fade: 2, interactive: true, cursorSize: 45, cursorStrength: 0.42 };
    if (!silkEngine) {
      silkEngine = createSilkWavesEngine(nextOpts);
    } else {
      silkEngine.setOptions(nextOpts);
    }
  }

  // ---------------- 无损中文 UI 翻译引擎 ----------------
  const LOWER_DICT = new Map(
    Object.entries(PAYLOAD.exactDict).map(([k, v]) => [k.toLowerCase(), v])
  );
  function zhDuration(raw) {
    return String(raw || '')
      .replace(/(\d+)\s*days?\b/gi, '$1 天')
      .replace(/(\d+)\s*hours?\b/gi, '$1 小时')
      .replace(/(\d+)\s*minutes?\b/gi, '$1 分钟')
      .replace(/(\d+)\s*seconds?\b/gi, '$1 秒')
      .replace(/(\d+)d\b/gi, '$1 天')
      .replace(/(\d+)h\b/gi, '$1 小时')
      .replace(/(\d+)m\b/gi, '$1 分钟')
      .replace(/,\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const COMPILED_PATTERNS = [
    { re: /^(\d+)\s+files?\s+changed$/i, fn: (_, n) => '已变更 ' + n + ' 个文件' },
    { re: /^(\d+)\s+tasks?\s+running$/i, fn: (_, n) => n + ' 个任务运行中' },
    { re: /^(\d+)\s+subagents?$/i, fn: (_, n) => '子智能体 ' + n },
    { re: /^(\d+)\s+artifacts?$/i, fn: (_, n) => '产物 ' + n },
    { re: /^(\d+)\s+seconds?\s+ago$/i, fn: (_, n) => n + ' 秒前' },
    { re: /^(\d+)\s+minutes?\s+ago$/i, fn: (_, n) => n + ' 分钟前' },
    { re: /^(\d+)\s+hours?\s+ago$/i, fn: (_, n) => n + ' 小时前' },
    { re: /^(\d+)\s+days?\s+ago$/i, fn: (_, n) => n + ' 天前' },
    { re: /^(\d+)\s*s\s+ago$/i, fn: (_, n) => n + ' 秒前' },
    { re: /^(\d+)\s*m\s+ago$/i, fn: (_, n) => n + ' 分钟前' },
    { re: /^(\d+)\s*h\s+ago$/i, fn: (_, n) => n + ' 小时前' },
    { re: /^(\d+)\s*d\s+ago$/i, fn: (_, n) => n + ' 天前' },
    { re: /^Thought for (\d+)\s*s$/i, fn: (_, n) => '已思考 ' + n + ' 秒' },
    { re: /^Thought for (\d+)\s+seconds?$/i, fn: (_, n) => '已思考 ' + n + ' 秒' },
    { re: /^Worked for (\d+)\s*s$/i, fn: (_, n) => '已耗时 ' + n + ' 秒' },
    { re: /^Worked for (\d+)\s*m$/i, fn: (_, n) => '已耗时 ' + n + ' 分钟' },
    { re: /^Worked for (\d+)\s*m\s+(\d+)\s*s$/i, fn: (_, m, s) => '已耗时 ' + m + ' 分 ' + s + ' 秒' },
    { re: /^Explored (\d+)\s+files?$/i, fn: (_, n) => '已查阅 ' + n + ' 个文件' },
    { re: /^Analyzed (\d+)\s+files?$/i, fn: (_, n) => '已分析 ' + n + ' 个文件' },
    { re: /^Edited (\d+)\s+files?$/i, fn: (_, n) => '已编辑 ' + n + ' 个文件' },
    { re: /^Read (\d+)\s+lines?$/i, fn: (_, n) => '已读取 ' + n + ' 行' },
    { re: /^(\d+)\/(\d+)\s+steps$/i, fn: (_, a, b) => a + '/' + b + ' 步骤' },
    { re: /^(\d+)\/(\d+)\s+steps\.\s*Show plan$/i, fn: (_, a, b) => a + '/' + b + ' 步骤 · 查看计划' },
    { re: /^Turn (\d+) of (\d+)$/i, fn: (_, a, b) => '第 ' + a + ' / ' + b + ' 轮' },
    { re: /^Load older messages,\s*showing (\d+) of (\d+)$/i, fn: (_, a, b) => '加载更早消息（当前显示 ' + a + ' / ' + b + ' 条）' },
    { re: /^Version\s+([\d.]+.*)$/i, fn: (_, v) => '版本 ' + v },
    { re: /^(\d+)%\s+left$/i, fn: (_, n) => '剩余 ' + n + '%' },
    { re: /^Resets in\s+(.+)$/i, fn: (_, t) => '重置倒计时：' + zhDuration(t) },
    { re: /^You have used some of your weekly limit,\s*it will fully refresh in\s+(.+?)\.?$/i, fn: (_, t) => '已消耗部分每周额度，将在 ' + zhDuration(t) + ' 后完全刷新。' },
    { re: /^You have used some of your 5-hour limit,\s*it will fully refresh in\s+(.+?)\.?$/i, fn: (_, t) => '已消耗部分 5 小时额度，将在 ' + zhDuration(t) + ' 后完全刷新。' },
    { re: /^Your plan:\s*(.+)$/i, fn: (_, p) => '当前方案：' + p },
    { re: /^Show (\d+) breakdowns?$/i, fn: (_, n) => '展开 ' + n + ' 项明细' },
    { re: /^Hide (\d+) breakdowns?$/i, fn: (_, n) => '收起 ' + n + ' 项明细' },
    { re: /^Just now$/i, fn: () => '刚刚' },
    { re: /^Yesterday$/i, fn: () => '昨天' },
    { re: /^Today$/i, fn: () => '今天' },
  ];

  const origTextMap = new WeakMap();
  const translatedNodes = new Set();
  const translatedAttrEls = new Set();

  function isCodeLike(text) {
    const s = text.trim();
    if (!s || s.length > 260) return true;
    if (/^https?:\/\//i.test(s)) return true;
    if (/^[A-Za-z]:\\/.test(s) || /^\/[\w.-]+\//.test(s)) return true;
    if (/[{};=<>`\\|]/.test(s)) return true;
    if (/^[\w-]+\.(ts|tsx|js|jsx|mjs|cjs|json|md|css|html|py|go|rs|sh|ps1|yaml|yml)$/i.test(s)) return true;
    if (/^[a-z]+([A-Z][a-z0-9]+)+$/.test(s)) return true;
    if (/^[a-z0-9]+_[a-z0-9_]+$/.test(s)) return true;
    return false;
  }

  function translateText(raw) {
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed || isCodeLike(trimmed)) return null;
    let hit = PAYLOAD.exactDict[trimmed] || LOWER_DICT.get(trimmed.toLowerCase());
    if (!hit) {
      for (const p of COMPILED_PATTERNS) {
        if (p.re.test(trimmed)) {
          hit = trimmed.replace(p.re, p.fn);
          break;
        }
      }
    }
    if (!hit || hit === trimmed) return null;
    const lead = (raw.match(/^\s*/) || [''])[0];
    const tail = (raw.match(/\s*$/) || [''])[0];
    return lead + hit + tail;
  }

  function isProtectedElement(el) {
    if (!el || el.nodeType !== 1) return true;
    try {
      return Boolean(el.closest(PAYLOAD.protectedSelector));
    } catch (_) {
      return false;
    }
  }

  function translateAttributes(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.id === HOST_ID || (el.closest && el.closest('#' + HOST_ID))) return;
    const attrs = ['placeholder', 'data-placeholder', 'title', 'aria-label'];
    for (const attr of attrs) {
      const val = el.getAttribute(attr);
      if (!val) continue;
      const origKey = 'data-agy-orig-' + attr;
      const zhKey = 'data-agy-zh-' + attr;
      // 若属性仍等于上次写入的译文，直接跳过，零重复写入
      if (el.getAttribute(zhKey) === val) continue;
      const zh = translateText(val);
      if (zh) {
        el.setAttribute(origKey, val);
        el.setAttribute(zhKey, zh);
        if (el.getAttribute(attr) !== zh) el.setAttribute(attr, zh);
        translatedAttrEls.add(el);
      } else if (el.hasAttribute(zhKey)) {
        // React 已将该属性改为无需翻译的新值，清理旧缓存避免回退覆盖
        el.removeAttribute(origKey);
        el.removeAttribute(zhKey);
      }
    }
  }

  function restoreAllI18n() {
    translatedNodes.forEach((node) => {
      if (origTextMap.has(node)) {
        const rec = origTextMap.get(node);
        const orig = typeof rec === 'string' ? rec : rec.orig;
        if (node.nodeValue !== orig) node.nodeValue = orig;
        origTextMap.delete(node);
      }
    });
    translatedNodes.clear();

    const attrs = ['placeholder', 'data-placeholder', 'title', 'aria-label'];
    translatedAttrEls.forEach((el) => {
      for (const attr of attrs) {
        const origKey = 'data-agy-orig-' + attr;
        const zhKey = 'data-agy-zh-' + attr;
        if (el.hasAttribute(origKey)) {
          if (el.getAttribute(attr) === el.getAttribute(zhKey)) {
            el.setAttribute(attr, el.getAttribute(origKey));
          }
          el.removeAttribute(origKey);
          el.removeAttribute(zhKey);
        }
      }
    });
    translatedAttrEls.clear();
    translatedCount = 0;
  }

  let isApplyingI18n = false;

  function applyI18nSubtree(root) {
    if (!state.langZh || !root) return;
    isApplyingI18n = true;
    try {
      if (root.nodeType === 1) {
        if (root.id === HOST_ID) return;
        translateAttributes(root);
        if (isProtectedElement(root)) return;
      }
      const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
        null
      );
      let node = walker.currentNode;
      while (node) {
        if (node.nodeType === 1) {
          if (node.id === HOST_ID) {
            node = walker.nextSibling() || walker.nextNode();
            continue;
          }
          translateAttributes(node);
        } else if (node.nodeType === 3) {
          const parent = node.parentElement;
          if (parent && !isProtectedElement(parent)) {
            const cur = node.nodeValue;
            const prev = origTextMap.get(node);
            // 若仍是上次已写入的中文译文，跳过不重算；若 React 复用节点写入了新值，则以新值为准刷新缓存
            if (prev && cur === prev.zh) {
              node = walker.nextNode();
              continue;
            }
            const zh = translateText(cur);
            if (zh) {
              origTextMap.set(node, { orig: cur, zh });
              if (node.nodeValue !== zh) node.nodeValue = zh;
              translatedNodes.add(node);
            } else if (prev) {
              origTextMap.delete(node);
              translatedNodes.delete(node);
            }
          }
        }
        node = walker.nextNode();
      }
      translatedCount = translatedNodes.size + translatedAttrEls.size;
    } finally {
      isApplyingI18n = false;
    }
  }

  // ---------------- 长代码块智能一键折叠 ----------------
  function cleanupCodeFolds() {
    document.querySelectorAll('.agy-code-fold-btn').forEach((btn) => btn.remove());
    document.querySelectorAll('pre[data-agy-fold-bound]').forEach((pre) => {
      pre.removeAttribute('data-agy-fold-bound');
      pre.removeAttribute('data-agy-folded');
    });
  }

  function enhanceLongCodeBlocks() {
    if (!state.codeFold) {
      cleanupCodeFolds();
      return;
    }
    const pres = document.querySelectorAll('pre');
    for (const pre of pres) {
      if (pre.closest('#' + HOST_ID) || pre.closest('.monaco-editor')) continue;
      if (pre.hasAttribute('data-agy-fold-bound')) continue;
      const text = pre.textContent || '';
      const lineCount = text.split('\n').length;
      if (lineCount < 18 && pre.scrollHeight < 380) continue;

      pre.setAttribute('data-agy-fold-bound', '1');
      pre.setAttribute('data-agy-folded', 'false');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'agy-code-fold-btn';
      btn.setAttribute('data-agy-no-i18n', '1');
      btn.textContent = '收起代码 (' + lineCount + ' 行)';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const folded = pre.getAttribute('data-agy-folded') === 'true';
        pre.setAttribute('data-agy-folded', folded ? 'false' : 'true');
        btn.textContent = folded ? ('收起代码 (' + lineCount + ' 行)') : ('展开全部 (' + lineCount + ' 行)');
      });
      pre.insertBefore(btn, pre.firstChild);
    }
  }

  // ---------------- 实时上下文全息遥测（本地真实日志 + DOM 流式速率融合） ----------------
  let telemetry = {
    turns: 0,
    estTokens: 0,
    pct: 4,
    codeBlocks: 0,
    chars: 0,
    source: 'dom',
    model: '',
    modelDisplay: '',
    tps: 0,
    ttftSec: 0,
    cacheHitPct: 0,
    sessionCacheHitPct: 0,
    totalCacheRead: 0,
    breakdown: { system: 0, conversation: 0, tools: 0 },
    pools: [
      { id: 'geminiPro', label: 'Gemini Pro / Neon', color: '#9D7BF7', remainingPct: 100, usedTokens5h: 0, calls5h: 0, resetText: 'READY' },
      { id: 'geminiFlash', label: 'Gemini Flash', color: '#58C4DC', remainingPct: 100, usedTokens5h: 0, calls5h: 0, resetText: 'READY' },
      { id: 'claude', label: 'Claude Pool', color: '#5E9EFF', remainingPct: 100, usedTokens5h: 0, calls5h: 0, resetText: 'READY' },
    ],
    trajectory: {
      sessions: 0,
      totalTokens: 0,
      totalNewTokens: 0,
      totalMessages: 0,
      totalCachedTokens: 0,
      adventure: { level: 1, rank: 'F', title: '见习冒险者', color: '#94A3B8', expPct: 0 },
      streakDays: 0,
      topModelDisplay: '',
      heatmap: [],
    },
    storage: { totalMb: 0, scratchMb: 0, scratchFiles: 0 },
    isStreaming: false,
  };
  let remoteTelemetry = null;
  let lastConvIdPolled = '';
  let lastStreamChars = 0;
  let lastStreamTime = 0;
  let streamStartTs = 0;
  let liveStreamTps = 0;
  let liveTtftSec = 0;
  let vialTab = 'quota'; // 'quota' | 'activity'
  let updateState = { busy: false, checked: false, hasUpdate: false, latestVersion: '', error: '' };
  let effortCardOpen = false;
  let effortSwitching = false;
  let effortDragging = false;
  let effortDragPointerId = null;
  let effortDragPreviewKey = '';
  let effortPendingKey = '';
  let effortInternalEscape = false;
  let effortJustDraggedUntil = 0;
  let isUpdatingInjected = false;
  let lastInlineTelSig = '';
  let lastInlineEffSig = '';
  let lastCtxStripSig = '';

  const EFFORT_LEVELS = [
    { key: 'low', label: '低', en: 'Low', desc: '毫秒级响应 · 轻快日常任务', pct: 25, bars: 1, aliases: ['low', '低', 'minimal', '最简'] },
    { key: 'medium', label: '中', en: 'Medium', desc: '均衡响应速度与逻辑推理', pct: 50, bars: 2, aliases: ['medium', '中'] },
    { key: 'high', label: '高', en: 'High', desc: '深度代码分析与复杂排障', pct: 75, bars: 3, aliases: ['high', '高'] },
    { key: 'extra-high', label: '极高', en: 'Extra', desc: '极限推理算力 · 系统架构与攻坚', pct: 100, bars: 4, aliases: ['extra high', 'xhigh', 'extra', '极高'] },
  ];

  function extractConversationId() {
    try {
      const m = (location.pathname || '').match(/\/c\/([a-zA-Z0-9_-]{8,80})/);
      return m ? m[1] : '';
    } catch (_) {
      return '';
    }
  }

  function formatCompactNum(n) {
    const num = Number(n) || 0;
    if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return String(Math.round(num));
  }

  function readNativeModelEffort() {
    const trig = document.querySelector('[data-testid="model-selector-trigger"]');
    let modelName = telemetry.modelDisplay || 'Gemini';
    let levelKey = 'high';
    if (trig) {
      const aria = String(trig.getAttribute('aria-label') || '');
      const text = String(trig.innerText || '').trim().replace(/\s+/g, ' ');
      const mAria = aria.match(/current:\s*([^.]+)/i);
      const raw = (mAria ? mAria[1] : text).trim();
      if (/extra\s*high|xhigh|极高/i.test(raw)) levelKey = 'extra-high';
      else if (/\bhigh\b|高/i.test(raw)) levelKey = 'high';
      else if (/\bmedium\b|中/i.test(raw)) levelKey = 'medium';
      else if (/\blow\b|\bminimal\b|低|最简/i.test(raw)) levelKey = 'low';
      const cleanedModel = raw
        .replace(/\b(extra\s*high|xhigh|high|medium|low|minimal)\b/ig, '')
        .replace(/(极高|最简|高|中|低)\s*$/g, '')
        .trim();
      if (cleanedModel) modelName = cleanedModel;
    } else if (telemetry.model) {
      if (/xhigh|extra/i.test(telemetry.model)) levelKey = 'extra-high';
      else if (/high/i.test(telemetry.model)) levelKey = 'high';
      else if (/medium|med/i.test(telemetry.model)) levelKey = 'medium';
      else if (/low|min/i.test(telemetry.model)) levelKey = 'low';
    }
    const levelObj = EFFORT_LEVELS.find((l) => l.key === levelKey) || EFFORT_LEVELS[2];
    return { modelName, levelKey: levelObj.key, levelObj, hasTrigger: Boolean(trig) };
  }

  function mergeTelemetrySnapshot() {
    const bubbles = document.querySelectorAll('[data-testid="user-message-bubble"], .agy-user-bubble');
    const codeBlocks = Array.from(document.querySelectorAll('pre')).filter((el) => !el.closest('#' + HOST_ID)).length;
    const mainText = (document.body && document.body.innerText) ? document.body.innerText : '';
    const chars = mainText.length;
    const isStreaming = Boolean(document.querySelector('[data-testid="input-cancel-button"]'));
    const now = performance.now();

    if (isStreaming) {
      if (!streamStartTs) {
        streamStartTs = now;
        lastStreamChars = chars;
        lastStreamTime = now;
      } else if (chars > lastStreamChars + 6 && now - lastStreamTime >= 250) {
        if (!liveTtftSec && streamStartTs) {
          liveTtftSec = Math.max(0.2, Number(((now - streamStartTs) / 1000).toFixed(2)));
        }
        const deltaChars = chars - lastStreamChars;
        const dtSec = (now - lastStreamTime) / 1000;
        const instantTps = Math.min(420, Math.max(4, (deltaChars / 2.2) / dtSec));
        liveStreamTps = liveStreamTps > 0 ? (liveStreamTps * 0.65 + instantTps * 0.35) : instantTps;
        lastStreamChars = chars;
        lastStreamTime = now;
      }
    } else if (streamStartTs) {
      streamStartTs = 0;
      lastStreamChars = chars;
      lastStreamTime = now;
      // 刚结束一轮输出时立即刷新本地日志，获取精确 Token 与缓存命中率
      setTimeout(() => refreshRemoteTelemetry(), 500);
    }

    const domEstTokens = Math.max(1200, Math.round(chars / 2.2) + bubbles.length * 1400 + codeBlocks * 260);
    const maxWindow = (remoteTelemetry && remoteTelemetry.contextWindow) || 512000;
    const cur = remoteTelemetry && remoteTelemetry.current;

    if (cur && cur.contextTokens > 0) {
      const displayTps = isStreaming && liveStreamTps > 0
        ? Number(liveStreamTps.toFixed(1))
        : (cur.tps > 0 ? cur.tps : Number(liveStreamTps.toFixed(1)));
      telemetry = {
        turns: cur.userTurns || bubbles.length,
        estTokens: cur.contextTokens,
        pct: Math.min(100, Number(cur.contextPct) || Math.round((cur.contextTokens / maxWindow) * 100)),
        codeBlocks,
        chars,
        source: 'transcript',
        model: cur.model || '',
        modelDisplay: cur.modelDisplay || '',
        tps: displayTps,
        ttftSec: liveTtftSec || cur.stepDurationSec || 0,
        cacheHitPct: Number(cur.latestCacheHitPct) || 0,
        sessionCacheHitPct: Number(cur.sessionCacheHitPct) || 0,
        totalCacheRead: cur.totalCacheRead || 0,
        breakdown: cur.breakdown || { system: 0, conversation: cur.contextTokens, tools: 0 },
        pools: (remoteTelemetry && remoteTelemetry.pools) || telemetry.pools,
        trajectory: (remoteTelemetry && remoteTelemetry.trajectory) || telemetry.trajectory,
        storage: (remoteTelemetry && remoteTelemetry.storage) || telemetry.storage,
        isStreaming,
      };
    } else {
      const pct = Math.min(99, Math.max(1, Number(((domEstTokens / maxWindow) * 100).toFixed(1))));
      const sys = Math.min(domEstTokens, 12000);
      const rem = Math.max(0, domEstTokens - sys);
      const tools = Math.round(rem * Math.min(0.65, codeBlocks * 0.08));
      telemetry = {
        turns: bubbles.length,
        estTokens: domEstTokens,
        pct,
        codeBlocks,
        chars,
        source: 'dom',
        model: '',
        modelDisplay: '',
        tps: Number(liveStreamTps.toFixed(1)),
        ttftSec: liveTtftSec,
        cacheHitPct: 0,
        sessionCacheHitPct: 0,
        totalCacheRead: 0,
        breakdown: { system: sys, conversation: Math.max(0, rem - tools), tools },
        pools: (remoteTelemetry && remoteTelemetry.pools) || telemetry.pools,
        trajectory: (remoteTelemetry && remoteTelemetry.trajectory) || telemetry.trajectory,
        storage: (remoteTelemetry && remoteTelemetry.storage) || telemetry.storage,
        isStreaming,
      };
    }
    return telemetry;
  }

  function computeTelemetry() {
    return mergeTelemetrySnapshot();
  }

  let telemetryInFlight = false;
  async function refreshRemoteTelemetry() {
    if (!hasNativeBridge() || telemetryInFlight || document.visibilityState === 'hidden') return;
    telemetryInFlight = true;
    try {
      const cid = extractConversationId();
      lastConvIdPolled = cid;
      const res = await callNativeBridge('read-telemetry', { conversationId: cid });
      if (res && res.ok) {
        remoteTelemetry = res;
        mergeTelemetrySnapshot();
        renderVial();
        syncComposerInlineWidgets();
      }
    } catch (_) {
    } finally {
      telemetryInFlight = false;
    }
  }

  const INSTANT_I18N_SELECTOR = '[data-testid="title-menu-bar"], [role="menu"], [role="listbox"], [role="dialog"], [role="tooltip"], [data-radix-popper-content-wrapper], .agy-overlay, .border-menu-border';

  function shouldTranslateImmediately(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.matches && el.matches(INSTANT_I18N_SELECTOR)) return true;
    if (el.closest && el.closest(INSTANT_I18N_SELECTOR)) return true;
    if (el.querySelector && el.querySelector('[role="menu"], [role="menuitem"], [role="option"], .border-menu-border')) return true;
    return false;
  }

  let mutationTimer = null;
  const pendingRoots = new Set();
  const observer = new MutationObserver((mutations) => {
    if (isApplyingI18n || isUpdatingInjected) return;
    const instantRoots = [];
    for (const m of mutations) {
      if (m.target && (m.target.id === HOST_ID || (m.target.closest && m.target.closest('[data-agy-injected]')))) continue;
      if (m.type === 'childList') {
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 1 && n.id !== HOST_ID && !n.hasAttribute('data-agy-injected')) {
            if (state.langZh && shouldTranslateImmediately(n)) {
              instantRoots.push(n);
            } else {
              pendingRoots.add(n);
            }
          } else if (n.nodeType === 3 && n.parentElement && !n.parentElement.closest('[data-agy-injected]')) {
            if (state.langZh && shouldTranslateImmediately(n.parentElement)) {
              instantRoots.push(n.parentElement);
            } else {
              pendingRoots.add(n.parentElement);
            }
          }
        });
      } else if (m.type === 'characterData' && m.target.parentElement) {
        if (m.target.parentElement.closest && m.target.parentElement.closest('[data-agy-injected]')) continue;
        const rec = origTextMap.get(m.target);
        if (rec && m.target.nodeValue === rec.zh) continue;
        if (state.langZh && shouldTranslateImmediately(m.target.parentElement)) {
          instantRoots.push(m.target.parentElement);
        } else {
          pendingRoots.add(m.target.parentElement);
        }
      }
    }

    // 关键：在 MutationObserver 微任务阶段（浏览器首帧绘制前 0ms）同步直翻所有下拉菜单/弹窗，彻底杜绝先闪英文再切中文！
    if (instantRoots.length > 0 && state.langZh) {
      for (const r of instantRoots) {
        if (document.contains(r)) applyI18nSubtree(r);
      }
    }
    if (instantRoots.length > 0 || mutations.some((m) => m.target && m.target.closest && m.target.closest('[data-testid="title-menu-bar"]'))) {
      injectTitleMenuUpdateOption();
    }

    if (pendingRoots.size > 0 && !mutationTimer) {
      mutationTimer = setTimeout(() => {
        mutationTimer = null;
        const roots = Array.from(pendingRoots);
        pendingRoots.clear();
        if (state.langZh) {
          for (const r of roots) {
            if (document.contains(r)) applyI18nSubtree(r);
          }
        }
        if (state.codeFold) enhanceLongCodeBlocks();
        const curCid = extractConversationId();
        if (curCid && curCid !== lastConvIdPolled) {
          refreshRemoteTelemetry();
        }
        computeTelemetry();
        renderVial();
        syncComposerInlineWidgets();
      }, 150);
    }
  });

  // ---------------- 应用样式到页面 ----------------
  function applyTheme() {
    const html = document.documentElement;
    let styleEl = document.getElementById(STYLE_ID);

    if (state.theme === 'native' || !PAYLOAD.themes[state.theme]) {
      if (styleEl) styleEl.remove();
      html.removeAttribute(ATTR_THEME);
      html.classList.toggle('dark', ORIG_META.hadDark);
      html.classList.toggle('light', ORIG_META.hadLight);
      syncSilkWavesBackground();
      if (hasNativeBridge()) {
        try { window.__agyNativeBridge(JSON.stringify({ action: 'sync-color-scheme', mode: 'auto' })); } catch (_) {}
      }
      return;
    }

    const theme = PAYLOAD.themes[state.theme];
    html.setAttribute(ATTR_THEME, theme.id);
    if (theme.mode === 'dark') {
      html.classList.add('dark');
      html.classList.remove('light');
    } else {
      html.classList.add('light');
      html.classList.remove('dark');
    }

    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    styleEl.textContent = compileThemeCss(state);
    syncSilkWavesBackground();
    if (hasNativeBridge()) {
      try { window.__agyNativeBridge(JSON.stringify({ action: 'sync-color-scheme', mode: theme.mode })); } catch (_) {}
    }
  }

  function applyI18n() {
    if (state.langZh) {
      applyI18nSubtree(document.body || document.documentElement);
    } else {
      restoreAllI18n();
    }
  }

  // ---------------- 文件路径提取工具 ----------------
  function decodeFileUriToPath(uri) {
    if (!uri || typeof uri !== 'string') return null;
    let s = uri.trim().split('#')[0].split('?')[0];
    if (/^file:\/\//i.test(s)) {
      s = s.replace(/^file:\/\/\//i, '');
      try { s = decodeURIComponent(s); } catch (_) {}
      if (/^\/[A-Za-z]:\//.test(s)) s = s.slice(1);
      if (/^[A-Za-z]:\//.test(s)) s = s.replace(/\//g, '\\');
      return s;
    }
    if (/^[A-Za-z]:[\\/]/.test(s)) {
      return s.replace(/\//g, '\\');
    }
    return null;
  }

  function findFileTargetInfo(targetEl) {
    if (!targetEl) return null;
    const node = targetEl.nodeType === 1 ? targetEl : targetEl.parentElement;
    if (!node || node.nodeType !== 1) return null;
    if (node.closest && node.closest('#' + HOST_ID)) return null;

    // 1. 优先匹配显式文件 URI 属性（[data-uri] / a[href^="file://"]），避免被内层无关 [title] 截断
    let el = node.closest('[data-uri], a[href^="file://"]');
    let localPath = null;
    if (el) {
      localPath = decodeFileUriToPath(el.getAttribute('data-uri') || el.getAttribute('href') || '');
    }

    // 2. 向上遍历查找带本地文件路径的 [title]（如 d:... 或 C:...）
    if (!localPath) {
      let cur = node;
      for (let i = 0; i < 6 && cur && cur.nodeType === 1; i++) {
        const title = cur.getAttribute && cur.getAttribute('title');
        if (title && (/^[A-Za-z]:[\\/].+/.test(title) || /^file:\/\//i.test(title))) {
          localPath = decodeFileUriToPath(title);
          if (localPath) {
            el = cur;
            break;
          }
        }
        cur = cur.parentElement;
      }
    }

    // 3. 兼容行内 <code> 或文本节点中的完整 Windows 路径（如 C:Projects...ile.ext）
    if (!localPath) {
      const codeEl = node.closest('code, a, button, span');
      const txt = codeEl ? (codeEl.innerText || '').trim() : '';
      if (txt && txt.length <= 260) {
        const pathMatch = txt.match(/([A-Za-z]:[\\/][^\s"'<>|*?]+(?:[\\/][^\s"'<>|*?]+)*)/);
        if (pathMatch) {
          localPath = decodeFileUriToPath(pathMatch[1]);
          el = codeEl;
        }
      }
    }

    if (!localPath) return null;
    const parts = localPath.split(/[\\/]/);
    const name = parts[parts.length - 1] || localPath;
    const isHtml = /\.(html?|svg)$/i.test(name);
    return { el: el || node, localPath, name, isHtml };
  }

  // ---------------- Shadow DOM：极光层 + 涟漪层 + 液位试管 + 悬浮面板 + 右键菜单 + HTML 预览 + 划词翻译 ----------------
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483640;';
  const shadow = host.attachShadow({ mode: 'open' });

  const dockStyle = document.createElement('style');
  dockStyle.textContent = `
    * { box-sizing: border-box; font-family: "PingFang SC", "Microsoft YaHei UI", "Segoe UI Variable", system-ui, sans-serif; }
    .dock-wrap {
      position: fixed;
      pointer-events: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
      z-index: 2147483640;
    }
    .dock-wrap.bottom-right { right: 18px; bottom: 18px; align-items: flex-end; }
    .dock-wrap.top-right { right: 18px; top: 38px; align-items: flex-end; flex-direction: column-reverse; }
    .dock-wrap.bottom-left { left: 18px; bottom: 18px; align-items: flex-start; }

    .trigger-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 34px;
      padding: 0 12px 0 10px;
      border-radius: 999px;
      border: 1px solid var(--d-border);
      background: var(--d-pill-bg);
      color: var(--d-fg);
      backdrop-filter: blur(14px);
      box-shadow: var(--d-shadow);
      cursor: pointer;
      font-size: 12px;
      font-weight: 500;
      transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease, border-color 140ms ease;
      opacity: 0.90;
      user-select: none;
    }
    .trigger-pill:hover { opacity: 1; transform: translateY(-1px); border-color: var(--d-accent); }
    .dots { display: inline-flex; align-items: center; gap: 3px; }
    .dot { width: 8px; height: 8px; border-radius: 999px; border: 1px solid rgba(128,128,128,0.28); }
    .pill-badge {
      font-size: 11px;
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--d-accent-soft);
      color: var(--d-accent);
      font-weight: 600;
    }

    .panel {
      width: 356px;
      max-width: calc(100vw - 32px);
      max-height: calc(100vh - 82px);
      overflow-y: auto;
      border-radius: 16px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(22px);
      box-shadow: var(--d-shadow);
      padding: 14px;
      display: none;
      flex-direction: column;
      gap: 10px;
      animation: popIn 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .panel.open { display: flex; }
    @keyframes popIn {
      from { opacity: 0; transform: translateY(7px) scale(0.975); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--d-border);
    }
    .head-title { font-size: 13px; font-weight: 650; display: flex; align-items: center; gap: 6px; }
    .kbd {
      font-size: 10.5px;
      padding: 1px 6px;
      border-radius: 6px;
      border: 1px solid var(--d-border);
      color: var(--d-muted);
      font-family: ui-monospace, Consolas, monospace;
    }
    .icon-btn {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--d-muted);
      cursor: pointer;
      font-size: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .icon-btn:hover { background: var(--d-hover); color: var(--d-fg); }

    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    .theme-card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding: 8px;
      border-radius: 12px;
      border: 1.5px solid var(--d-border);
      background: var(--d-card-bg);
      cursor: pointer;
      text-align: left;
      color: var(--d-fg);
      transition: border-color 150ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease;
    }
    .theme-card:hover { transform: translateY(-2px); border-color: var(--d-accent); }
    .theme-card.active { border-color: var(--d-accent); box-shadow: 0 0 0 2px var(--d-accent-soft); }
    .theme-card.wide { grid-column: span 2; }
    .theme-card.wide .mini-window { height: 56px; position: relative; }
    .mini-window { height: 48px; border-radius: 7px; overflow: hidden; display: flex; border: 1px solid rgba(128,128,128,0.22); }
    .mini-side { width: 28%; padding: 5px 4px; display: flex; flex-direction: column; gap: 4px; }
    .mini-pill { height: 7px; border-radius: 999px; width: 88%; }
    .mini-bar { height: 4px; border-radius: 999px; width: 70%; opacity: 0.45; }
    .mini-main { flex: 1; padding: 6px; display: flex; flex-direction: column; justify-content: space-between; }
    .mini-bubble { height: 8px; width: 62%; border-radius: 4px; align-self: flex-end; }
    .mini-code { height: 17px; width: 100%; border-radius: 4px; padding: 4px; display: flex; flex-direction: column; gap: 3px; }
    .mini-line { height: 3px; border-radius: 999px; }

    .card-meta { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
    .card-name { font-size: 12px; font-weight: 600; }
    .card-key { font-size: 10px; color: var(--d-muted); font-family: ui-monospace, Consolas, monospace; }
    .card-tag { font-size: 11px; color: var(--d-muted); }

    .native-btn {
      width: 100%;
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px dashed var(--d-border);
      background: transparent;
      color: var(--d-muted);
      font-size: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: all 140ms ease;
    }
    .native-btn:hover, .native-btn.active {
      border-style: solid;
      border-color: var(--d-accent);
      color: var(--d-fg);
      background: var(--d-accent-soft);
    }

    .row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
    .row-label { color: var(--d-fg); font-weight: 500; display: flex; align-items: center; gap: 6px; }
    .row-sub { font-size: 11px; color: var(--d-muted); }

    .switch {
      position: relative;
      width: 36px;
      height: 20px;
      border-radius: 999px;
      border: 1px solid var(--d-border);
      background: var(--d-hover);
      cursor: pointer;
      padding: 0;
      flex-shrink: 0;
      transition: background 150ms ease;
    }
    .switch.on { background: var(--d-accent); border-color: var(--d-accent); }
    .switch::after {
      content: '';
      position: absolute;
      top: 2px;
      left: 2px;
      width: 14px;
      height: 14px;
      border-radius: 999px;
      background: #ffffff;
      transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
      box-shadow: 0 1px 3px rgba(0,0,0,0.24);
    }
    .switch.on::after { transform: translateX(16px); }

    .chip-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }
    .chip-toggle {
      padding: 6px 6px;
      border-radius: 9px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      color: var(--d-muted);
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      text-align: center;
      transition: all 140ms ease;
    }
    .chip-toggle:hover { border-color: var(--d-accent); color: var(--d-fg); }
    .chip-toggle.on {
      border-color: var(--d-accent);
      background: var(--d-accent-soft);
      color: var(--d-accent);
      font-weight: 600;
    }

    .seg {
      display: inline-flex;
      gap: 3px;
      padding: 2px;
      border-radius: 8px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
    }
    .seg-btn {
      border: none;
      background: transparent;
      color: var(--d-muted);
      font-size: 11px;
      padding: 4px 7px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 120ms ease;
    }
    .seg-btn:hover { color: var(--d-fg); }
    .seg-btn.active { background: var(--d-accent); color: var(--d-accent-fg); font-weight: 600; }

    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 8px;
      border-top: 1px solid var(--d-border);
    }
    .util-btn {
      flex: 1;
      padding: 6px 8px;
      border-radius: 8px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      color: var(--d-muted);
      font-size: 11px;
      cursor: pointer;
      transition: all 120ms ease;
    }
    .util-btn:hover { color: var(--d-fg); border-color: var(--d-accent); }

    .ctx-menu {
      position: fixed;
      pointer-events: auto;
      min-width: 210px;
      max-width: 300px;
      padding: 6px;
      border-radius: 12px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(20px);
      box-shadow: var(--d-shadow);
      display: none;
      flex-direction: column;
      gap: 2px;
      z-index: 2147483645;
      animation: popIn 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .ctx-menu.open { display: flex; }
    .ctx-head {
      padding: 5px 8px 6px;
      font-size: 11px;
      color: var(--d-muted);
      border-bottom: 1px solid var(--d-border);
      margin-bottom: 3px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ctx-item {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--d-fg);
      font-size: 12px;
      padding: 7px 9px;
      border-radius: 8px;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: background 110ms ease;
    }
    .ctx-item:hover { background: var(--d-accent-soft); }
    .ctx-item.primary { font-weight: 600; color: var(--d-accent); }

    .preview-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.36);
      backdrop-filter: blur(5px);
      pointer-events: auto;
      display: none;
      align-items: center;
      justify-content: flex-end;
      padding: 14px;
      z-index: 2147483644;
    }
    .preview-backdrop.open { display: flex; }
    .preview-backdrop.fullscreen { justify-content: center; padding: 12px; }
    .preview-shell {
      width: min(1080px, 72vw);
      height: calc(100vh - 28px);
      border-radius: 16px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.42);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: popIn 220ms cubic-bezier(0.22, 1, 0.36, 1);
      transition: width 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .preview-backdrop.fullscreen .preview-shell { width: calc(100vw - 24px); height: calc(100vh - 24px); }
    .preview-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 14px;
      border-bottom: 1px solid var(--d-border);
      background: var(--d-card-bg);
    }
    .preview-title-wrap { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .preview-title { font-size: 13px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .preview-path { font-size: 11px; color: var(--d-muted); font-family: ui-monospace, Consolas, monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .preview-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .pv-btn {
      border: 1px solid var(--d-border);
      background: transparent;
      color: var(--d-fg);
      font-size: 11.5px;
      padding: 5px 9px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 120ms ease;
    }
    .pv-btn:hover { border-color: var(--d-accent); background: var(--d-accent-soft); }
    .pv-btn.active { background: var(--d-accent); color: var(--d-accent-fg); border-color: var(--d-accent); font-weight: 600; }
    .preview-body { flex: 1; min-height: 0; position: relative; background: #ffffff; }
    .preview-iframe { width: 100%; height: 100%; border: none; display: block; background: #ffffff; }
    .preview-source {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 16px;
      overflow: auto;
      background: var(--d-card-bg);
      color: var(--d-fg);
      font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
      font-size: 12.5px;
      line-height: 1.55;
      white-space: pre-wrap;
      word-break: break-word;
      display: none;
    }

    .toast {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%) translateY(12px);
      padding: 7px 14px;
      border-radius: 999px;
      background: var(--d-panel-bg);
      color: var(--d-fg);
      border: 1px solid var(--d-accent);
      box-shadow: var(--d-shadow);
      font-size: 12px;
      font-weight: 500;
      opacity: 0;
      pointer-events: none;
      transition: opacity 180ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
      backdrop-filter: blur(14px);
      z-index: 2147483647;
    }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  ` + PAYLOAD.opticalShadowCss;
  shadow.appendChild(dockStyle);

  // 光学极光层 + 指针视差聚光 + 点击涟漪层
  const auroraLayer = document.createElement('div');
  auroraLayer.className = 'aurora-layer';
  auroraLayer.innerHTML =
    '<div class="aurora-blob aurora-top-left"></div>' +
    '<div class="aurora-blob aurora-top-right"></div>' +
    '<div class="aurora-blob aurora-horizon"></div>' +
    '<div class="cursor-glow" id="agy-cursor-glow"></div>';
  shadow.appendChild(auroraLayer);

  const rippleStage = document.createElement('div');
  rippleStage.className = 'ripple-stage';
  shadow.appendChild(rippleStage);

  const dockWrap = document.createElement('div');
  dockWrap.className = 'dock-wrap ' + state.dockCorner;
  const panel = document.createElement('div');
  panel.className = 'panel';
  const vialCard = document.createElement('div');
  vialCard.className = 'vial-card';
  const dockBar = document.createElement('div');
  dockBar.className = 'dock-bar';

  const vialBtn = document.createElement('button');
  vialBtn.className = 'vial-btn';
  vialBtn.type = 'button';
  vialBtn.title = '对话上下文液位遥测（点击查看详情）';

  const triggerBtn = document.createElement('button');
  triggerBtn.className = 'trigger-pill';
  triggerBtn.type = 'button';

  dockBar.appendChild(vialBtn);
  dockBar.appendChild(triggerBtn);
  dockWrap.appendChild(vialCard);
  dockWrap.appendChild(panel);
  dockWrap.appendChild(dockBar);
  shadow.appendChild(dockWrap);

  const topQuotaPill = document.createElement('button');
  topQuotaPill.type = 'button';
  topQuotaPill.className = 'top-quota-pill';
  topQuotaPill.title = '5h 滚动模型额度与缓存命中遥测（Alt+Shift+Q 展开详情）';
  shadow.appendChild(topQuotaPill);

  const effortCard = document.createElement('div');
  effortCard.className = 'effort-card';
  shadow.appendChild(effortCard);

  const ctxMenu = document.createElement('div');
  ctxMenu.className = 'ctx-menu';
  shadow.appendChild(ctxMenu);

  const selTransPill = document.createElement('button');
  selTransPill.type = 'button';
  selTransPill.className = 'sel-trans-pill';
  selTransPill.textContent = '🌐 译为中文';
  shadow.appendChild(selTransPill);

  const transPopover = document.createElement('div');
  transPopover.className = 'trans-popover';
  shadow.appendChild(transPopover);

  const previewBackdrop = document.createElement('div');
  previewBackdrop.className = 'preview-backdrop';
  previewBackdrop.innerHTML =
    '<div class="preview-shell">' +
      '<div class="preview-bar">' +
        '<div class="preview-title-wrap">' +
          '<div class="preview-title" id="pv-title">HTML 实时预览</div>' +
          '<div class="preview-path" id="pv-path"></div>' +
        '</div>' +
        '<div class="preview-actions">' +
          '<button type="button" class="pv-btn active" data-pv="mode-render">渲染预览</button>' +
          '<button type="button" class="pv-btn" data-pv="mode-source">查看源码</button>' +
          '<button type="button" class="pv-btn" data-pv="refresh">刷新</button>' +
          '<button type="button" class="pv-btn" data-pv="reveal">打开文件夹</button>' +
          '<button type="button" class="pv-btn" data-pv="external">系统浏览器</button>' +
          '<button type="button" class="pv-btn" data-pv="fullscreen">全屏</button>' +
          '<button type="button" class="icon-btn" data-pv="close" title="关闭 (Esc)">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="preview-body">' +
        '<iframe class="preview-iframe" id="pv-frame" sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads allow-same-origin"></iframe>' +
        '<pre class="preview-source" id="pv-source"></pre>' +
      '</div>' +
    '</div>';
  shadow.appendChild(previewBackdrop);

  const toastEl = document.createElement('div');
  toastEl.className = 'toast';
  shadow.appendChild(toastEl);

  const cursorGlow = shadow.getElementById('agy-cursor-glow');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  // ---------------- 光学动效交互：指针视差聚光 + 闲置休眠 + 点击涟漪 ----------------
  let glowRaf = 0;
  let glowIdleTimer = null;
  let lastPointer = { x: 0, y: 0 };

  function updateOpticalLayerState() {
    const active = state.theme !== 'native' && state.optical !== 'off';
    const hidden = document.visibilityState === 'hidden';
    auroraLayer.className = 'aurora-layer' + (active ? (' ' + state.optical) : '') + (hidden ? ' sleeping' : '');
    vialBtn.classList.toggle('sleeping', hidden || state.optical === 'off');
    if (!active) cursorGlow.classList.remove('active');
  }

  function onPointerMove(e) {
    if (state.theme === 'native' || state.optical !== 'immersive') return;
    lastPointer.x = e.clientX;
    lastPointer.y = e.clientY;
    if (!glowRaf) {
      glowRaf = requestAnimationFrame(() => {
        glowRaf = 0;
        cursorGlow.style.transform = 'translate3d(' + lastPointer.x + 'px,' + lastPointer.y + 'px,0)';
        cursorGlow.classList.add('active');
      });
    }
    if (glowIdleTimer) clearTimeout(glowIdleTimer);
    glowIdleTimer = setTimeout(() => {
      cursorGlow.classList.remove('active');
    }, 1600);
  }

  function spawnOpticalRipple(x, y) {
    if (state.theme === 'native' || state.optical === 'off') return;
    const dot = document.createElement('div');
    dot.className = 'optical-ripple';
    dot.style.left = x + 'px';
    dot.style.top = y + 'px';
    rippleStage.appendChild(dot);
    setTimeout(() => dot.remove(), 540);
  }

  function onVisibilityChange() {
    updateOpticalLayerState();
  }

  // ---------------- 自动昼夜跟随系统 ----------------
  const darkMql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function onSystemSchemeChange(e) {
    if (!state.autoFollowSystem) return;
    const next = e.matches ? state.darkPair : state.lightPair;
    if (state.theme !== next) {
      state.theme = next;
      syncAndRender('自动昼夜 · ' + PAYLOAD.themes[next].name);
    }
  }

  // ---------------- 划词 / 思考段落一键双语对照翻译 ----------------
  let pendingSelectionText = '';
  let pendingSelectionRect = null;

  function hideSelectionTranslate() {
    selTransPill.classList.remove('open');
    pendingSelectionText = '';
  }

  function hideTransPopover() {
    transPopover.classList.remove('open');
  }

  function onMouseUpTranslate(e) {
    if (e.composedPath && e.composedPath().includes(host)) return;
    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        hideSelectionTranslate();
        return;
      }
      const txt = sel.toString().trim();
      if (txt.length < 8 || txt.length > 2500) {
        hideSelectionTranslate();
        return;
      }
      // 仅对包含较多拉丁字母且不在代码/编辑区的选中文本展示划词翻译按钮
      const anchorEl = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
      if (!anchorEl || anchorEl.closest('pre, code, .monaco-editor, .xterm, textarea, input, [contenteditable="true"]')) {
        hideSelectionTranslate();
        return;
      }
      const latinMatches = txt.match(/[A-Za-z]/g);
      if (!latinMatches || latinMatches.length < 6) {
        hideSelectionTranslate();
        return;
      }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) return;
      pendingSelectionText = txt;
      pendingSelectionRect = rect;
      selTransPill.classList.add('open');
      selTransPill.style.left = Math.min(window.innerWidth - 120, Math.max(12, rect.left + rect.width / 2 - 48)) + 'px';
      selTransPill.style.top = Math.max(12, rect.top - 38) + 'px';
    }, 30);
  }

  selTransPill.addEventListener('click', async () => {
    const src = pendingSelectionText;
    const rect = pendingSelectionRect;
    hideSelectionTranslate();
    if (!src) return;
    transPopover.innerHTML = '<div class="row"><strong style="font-size:12.5px;">双语对照翻译</strong><button type="button" class="icon-btn" data-tr="close">×</button></div><div class="row-sub">正在翻译中...</div>';
    transPopover.classList.add('open');
    const left = rect ? Math.min(window.innerWidth - 456, Math.max(16, rect.left)) : 24;
    const top = rect ? Math.min(window.innerHeight - 240, Math.max(46, rect.bottom + 10)) : 80;
    transPopover.style.left = left + 'px';
    transPopover.style.top = top + 'px';

    const r = await callNativeBridge('translate-text', { text: src, targetLang: 'zh-CN' });
    if (!r || !r.ok) {
      transPopover.innerHTML =
        '<div class="row"><strong style="font-size:12.5px;">双语对照翻译</strong><button type="button" class="icon-btn" data-tr="close">×</button></div>' +
        '<div class="row-sub">' + ((r && r.error) || '翻译暂不可用') + '</div>';
      return;
    }
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    transPopover.innerHTML =
      '<div class="row">' +
        '<strong style="font-size:12.5px;">双语对照译文</strong>' +
        '<div style="display:flex;gap:6px;align-items:center;">' +
          '<button type="button" class="pv-btn" data-tr="copy">复制译文</button>' +
          '<button type="button" class="icon-btn" data-tr="close">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="trans-src">' + esc(r.source) + '</div>' +
      '<div class="trans-zh">' + esc(r.translated) + '</div>';
    transPopover.dataset.lastZh = r.translated;
  });

  transPopover.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tr]');
    if (!btn) return;
    const act = btn.getAttribute('data-tr');
    if (act === 'close') hideTransPopover();
    else if (act === 'copy') {
      navigator.clipboard?.writeText(transPopover.dataset.lastZh || '').then(() => showToast('已复制中文译文'));
    }
  });

  // ---------------- 内置 HTML 渲染面板逻辑 ----------------
  let currentPreviewPath = null;
  let previewFullscreen = false;

  const pvTitle = shadow.getElementById('pv-title');
  const pvPath = shadow.getElementById('pv-path');
  const pvFrame = shadow.getElementById('pv-frame');
  const pvSource = shadow.getElementById('pv-source');

  function setPreviewMode(mode) {
    pvFrame.style.display = mode === 'render' ? 'block' : 'none';
    pvSource.style.display = mode === 'source' ? 'block' : 'none';
    previewBackdrop.querySelector('[data-pv="mode-render"]').classList.toggle('active', mode === 'render');
    previewBackdrop.querySelector('[data-pv="mode-source"]').classList.toggle('active', mode === 'source');
  }

  function closeHtmlPreview() {
    previewBackdrop.classList.remove('open');
    pvFrame.srcdoc = '';
    currentPreviewPath = null;
  }

  async function openHtmlPreview(filePath) {
    showToast('正在加载 HTML 实时渲染...');
    const res = await callNativeBridge('read-html', filePath);
    if (!res || !res.ok) {
      showToast((res && res.error) ? res.error : '读取 HTML 失败');
      return;
    }
    currentPreviewPath = res.path;
    pvTitle.textContent = res.name || 'HTML 实时预览';
    pvPath.textContent = res.path || filePath;
    pvFrame.srcdoc = res.html || '';
    pvSource.textContent = res.rawSource || res.html || '';
    setPreviewMode('render');
    previewBackdrop.classList.toggle('fullscreen', previewFullscreen);
    previewBackdrop.classList.add('open');
  }

  previewBackdrop.addEventListener('click', async (e) => {
    if (e.target === previewBackdrop) {
      closeHtmlPreview();
      return;
    }
    const btn = e.target.closest('[data-pv]');
    if (!btn) return;
    const act = btn.getAttribute('data-pv');
    if (act === 'close') closeHtmlPreview();
    else if (act === 'mode-render') setPreviewMode('render');
    else if (act === 'mode-source') setPreviewMode('source');
    else if (act === 'refresh' && currentPreviewPath) await openHtmlPreview(currentPreviewPath);
    else if (act === 'reveal' && currentPreviewPath) {
      const r = await callNativeBridge('reveal', currentPreviewPath);
      showToast(r && r.ok ? '已在资源管理器中定位文件' : ((r && r.error) || '打开文件夹失败'));
    } else if (act === 'external' && currentPreviewPath) {
      const r = await callNativeBridge('open-external', currentPreviewPath);
      showToast(r && r.ok ? '已用系统浏览器打开' : ((r && r.error) || '打开失败'));
    } else if (act === 'fullscreen') {
      previewFullscreen = !previewFullscreen;
      previewBackdrop.classList.toggle('fullscreen', previewFullscreen);
      btn.classList.toggle('active', previewFullscreen);
    }
  });

  // ---------------- 会话页面与文件链接增强右键菜单逻辑 ----------------
  let activeCtxState = null;

  function hideCtxMenu() {
    ctxMenu.classList.remove('open');
    activeCtxState = null;
  }

  function ensureHostMounted() {
    document.querySelectorAll('#' + HOST_ID).forEach((el) => {
      if (el !== host) el.remove();
    });
    if (!host.isConnected) {
      (document.body || document.documentElement).appendChild(host);
    }
    return host.isConnected;
  }

  function copyPlainText(text, okMsg) {
    const val = String(text || '');
    if (!val) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(
        () => showToast(okMsg || '已复制'),
        () => {
          try {
            const ta = document.createElement('textarea');
            ta.value = val;
            ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            showToast(okMsg || '已复制');
          } catch (_) {
            showToast('复制失败，请使用 Ctrl+C');
          }
        }
      );
    }
  }

  function showCtxMenu(ctxData, clientX, clientY) {
    if (!ensureHostMounted()) return false;
    activeCtxState = ctxData;
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const items = [];
    let headText = '';
    let headTitle = '';

    if (ctxData.kind === 'file') {
      const f = ctxData.fileInfo;
      headText = f.name;
      headTitle = f.localPath;
      items.push('<button type="button" class="ctx-item primary" data-ctx="reveal">📂 打开所在文件夹</button>');
      if (f.isHtml) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="preview-html">🌐 内置渲染预览 HTML</button>');
      }
      items.push(
        '<button type="button" class="ctx-item" data-ctx="open-external">↗ 用系统默认程序打开</button>'
      );
      if (ctxData.selectedText) {
        items.push('<button type="button" class="ctx-item" data-ctx="copy-selection">📋 复制选中内容</button>');
      }
      items.push(
        '<button type="button" class="ctx-item" data-ctx="copy-path">📋 复制完整路径</button>',
        '<button type="button" class="ctx-item" data-ctx="copy-name">📄 复制文件名</button>'
      );
    } else if (ctxData.kind === 'selection') {
      headText = '已选 ' + ctxData.selectedText.length + ' 字';
      headTitle = ctxData.selectedText.slice(0, 120);
      items.push('<button type="button" class="ctx-item primary" data-ctx="copy-selection">📋 复制 (Ctrl+C)</button>');
      if (ctxData.selectedPath) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="reveal-selected">📂 打开所选路径目录</button>');
      }
      if (/[A-Za-z]{3,}/.test(ctxData.selectedText) && ctxData.selectedText.length <= 2500) {
        items.push('<button type="button" class="ctx-item" data-ctx="translate-selection">🌐 译为中文对照</button>');
      }
      items.push('<button type="button" class="ctx-item" data-ctx="open-brain">🗂 打开会话轨迹目录</button>');
    } else if (ctxData.kind === 'chat') {
      headText = '会话快捷操作';
      headTitle = 'Antigravity 增强右键菜单';
      if (ctxData.blockText) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="copy-block">📋 复制当前段落/消息</button>');
      }
      items.push(
        '<button type="button" class="ctx-item" data-ctx="open-brain">📂 打开本地轨迹目录</button>',
        '<button type="button" class="ctx-item" data-ctx="open-telemetry">🧪 查看用量与 5h 配额</button>',
        '<button type="button" class="ctx-item" data-ctx="open-effort">✦ 调整推理强度</button>'
      );
    } else {
      return false;
    }

    ctxMenu.innerHTML =
      '<div class="ctx-head" title="' + esc(headTitle) + '">' + esc(headText) + '</div>' +
      items.join('');

    ctxMenu.classList.add('open');
    const menuRect = ctxMenu.getBoundingClientRect();
    const x = Math.min(clientX, window.innerWidth - menuRect.width - 12);
    const y = Math.min(clientY, window.innerHeight - menuRect.height - 12);
    ctxMenu.style.left = Math.max(8, x) + 'px';
    ctxMenu.style.top = Math.max(8, y) + 'px';
    return true;
  }

  ctxMenu.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-ctx]');
    if (!btn || !activeCtxState) return;
    const ctx = activeCtxState;
    const act = btn.getAttribute('data-ctx');
    hideCtxMenu();

    if (act === 'reveal' && ctx.fileInfo) {
      const r = await callNativeBridge('reveal', ctx.fileInfo.localPath);
      showToast(r && r.ok ? '已打开所在文件夹' : ((r && r.error) || '打开文件夹失败'));
    } else if (act === 'reveal-selected' && ctx.selectedPath) {
      const r = await callNativeBridge('reveal', ctx.selectedPath);
      showToast(r && r.ok ? '已打开所选路径目录' : ((r && r.error) || '打开文件夹失败'));
    } else if (act === 'preview-html' && ctx.fileInfo) {
      await openHtmlPreview(ctx.fileInfo.localPath);
    } else if (act === 'open-external' && ctx.fileInfo) {
      const r = await callNativeBridge('open-external', ctx.fileInfo.localPath);
      showToast(r && r.ok ? '已调用系统默认程序打开' : ((r && r.error) || '打开失败'));
    } else if (act === 'copy-path' && ctx.fileInfo) {
      copyPlainText(ctx.fileInfo.localPath, '已复制完整路径');
    } else if (act === 'copy-name' && ctx.fileInfo) {
      copyPlainText(ctx.fileInfo.name, '已复制文件名');
    } else if (act === 'copy-selection' && ctx.selectedText) {
      copyPlainText(ctx.selectedText, '已复制选中文本');
    } else if (act === 'copy-block' && ctx.blockText) {
      copyPlainText(ctx.blockText, '已复制当前内容');
    } else if (act === 'translate-selection' && ctx.selectedText) {
      const src = ctx.selectedText;
      transPopover.innerHTML = '<div class="row"><strong style="font-size:12.5px;">双语对照翻译</strong><button type="button" class="icon-btn" data-tr="close">×</button></div><div class="row-sub">正在翻译中...</div>';
      transPopover.classList.add('open');
      transPopover.style.left = Math.min(window.innerWidth - 456, Math.max(16, ctx.clientX || 24)) + 'px';
      transPopover.style.top = Math.min(window.innerHeight - 240, Math.max(46, (ctx.clientY || 80) + 10)) + 'px';
      const r = await callNativeBridge('translate-text', { text: src, targetLang: 'zh-CN' });
      const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      if (!r || !r.ok) {
        transPopover.innerHTML =
          '<div class="row"><strong style="font-size:12.5px;">双语对照翻译</strong><button type="button" class="icon-btn" data-tr="close">×</button></div>' +
          '<div class="row-sub">' + esc((r && r.error) || '翻译暂不可用') + '</div>';
      } else {
        transPopover.innerHTML =
          '<div class="row">' +
            '<strong style="font-size:12.5px;">双语对照译文</strong>' +
            '<div style="display:flex;gap:6px;align-items:center;">' +
              '<button type="button" class="pv-btn" data-tr="copy">复制译文</button>' +
              '<button type="button" class="icon-btn" data-tr="close">×</button>' +
            '</div>' +
          '</div>' +
          '<div class="trans-src">' + esc(r.source) + '</div>' +
          '<div class="trans-zh">' + esc(r.translated) + '</div>';
        transPopover.dataset.lastZh = r.translated;
      }
    } else if (act === 'open-brain') {
      const r = await callNativeBridge('open-brain-dir', {});
      showToast(r && r.ok ? '已打开本地轨迹目录' : ((r && r.error) || '打开目录失败'));
    } else if (act === 'open-telemetry') {
      panelOpen = false;
      effortCardOpen = false;
      vialCardOpen = true;
      refreshRemoteTelemetry();
      renderDock();
    } else if (act === 'open-effort') {
      toggleEffortCard();
    }
  });

  function onContextMenu(e) {
    const rawTarget = e.target;
    const targetEl = rawTarget && (rawTarget.nodeType === 1 ? rawTarget : rawTarget.parentElement);
    if (!targetEl) return;
    if (targetEl.closest && targetEl.closest('#' + HOST_ID)) return;

    // 保留输入框、终端与代码编辑器的原版右键（复制/剪切/粘贴）不干扰
    if (targetEl.closest('input, textarea, [contenteditable="true"], .monaco-editor, .xterm')) {
      hideCtxMenu();
      return;
    }

    const sel = window.getSelection ? window.getSelection() : null;
    const selectedText = (sel && !sel.isCollapsed) ? sel.toString().trim() : '';

    // 1. 优先识别文件链接、产物条目与行内本地文件路径
    const fileInfo = findFileTargetInfo(targetEl);
    if (fileInfo) {
      if (showCtxMenu({ kind: 'file', fileInfo, selectedText, clientX: e.clientX, clientY: e.clientY }, e.clientX, e.clientY)) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    // 2. 会话区划选文本：提供复制 / 打开所选路径目录 / 译为中文
    if (selectedText) {
      const mPath = selectedText.match(/([A-Za-z]:[\\/][^\s"'<>|*?]+(?:[\\/][^\s"'<>|*?]+)*)/);
      const selectedPath = mPath ? decodeFileUriToPath(mPath[1]) : null;
      if (showCtxMenu({ kind: 'selection', selectedText, selectedPath, clientX: e.clientX, clientY: e.clientY }, e.clientX, e.clientY)) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    // 3. 会话主画布普通消息/段落右键（避开左侧会话栏、顶栏与悬浮按钮，保留原生侧栏操作）
    const inSidebarOrHeader = targetEl.closest('.bg-sidebar, [data-testid="title-menu-bar"], [role="menu"], [role="dialog"], .surface-composer-card');
    if (!inSidebarOrHeader && targetEl.closest('.agy-inset-shell')) {
      const blockEl = targetEl.closest('pre, .agy-user-bubble, [data-testid="user-message-bubble"], p, li, blockquote, article, [data-testid*="message"]');
      const blockText = blockEl ? (blockEl.innerText || '').trim().slice(0, 12000) : '';
      if (showCtxMenu({ kind: 'chat', blockText, clientX: e.clientX, clientY: e.clientY }, e.clientX, e.clientY)) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    hideCtxMenu();
  }

  function onClickCapture(e) {
    if (e.button === 0 && state.optical !== 'off') {
      const interactive = e.target && e.target.closest && e.target.closest('button, a, [role="button"], [role="tab"], [role="menuitem"]');
      if (interactive) spawnOpticalRipple(e.clientX, e.clientY);
    }
    if (!state.htmlPreview || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const fileInfo = findFileTargetInfo(e.target);
    if (!fileInfo || !fileInfo.isHtml) return;
    if (!hasNativeBridge()) return;
    e.preventDefault();
    e.stopPropagation();
    openHtmlPreview(fileInfo.localPath);
  }

  // ---------------- 悬浮面板 + 液位试管配色与渲染 ----------------
  function applyDockPalette() {
    const active = PAYLOAD.themes[state.theme];
    const isLight = active ? active.mode === 'light' : !document.documentElement.classList.contains('dark');
    const vars = active
      ? {
          '--d-panel-bg': isLight ? 'rgba(252, 250, 245, 0.96)' : 'rgba(26, 26, 36, 0.96)',
          '--d-pill-bg': isLight ? 'rgba(250, 248, 242, 0.92)' : 'rgba(26, 26, 36, 0.90)',
          '--d-card-bg': active.tokens.card,
          '--d-fg': active.tokens.foreground,
          '--d-muted': active.tokens.mutedForeground,
          '--d-border': active.tokens.border,
          '--d-accent': active.tokens.primary,
          '--d-accent-fg': active.tokens.primaryForeground,
          '--d-accent-soft': active.tokens.selection,
          '--d-hover': active.tokens.muted,
          '--d-shadow': active.tokens.shadow,
          '--d-aurora-a': active.tokens.auroraA,
          '--d-aurora-b': active.tokens.auroraB,
          '--d-aurora-c': active.tokens.auroraC,
          '--d-spotlight': active.tokens.spotlight,
          '--d-ripple': active.tokens.ripple,
          '--d-tube-border': isLight ? 'rgba(24, 28, 36, 0.18)' : 'rgba(255, 255, 255, 0.22)',
          '--d-track-bg': isLight ? 'rgba(24, 28, 36, 0.10)' : 'rgba(128, 128, 128, 0.18)',
          '--d-verified-fg': isLight ? '#047857' : '#6EE7B7',
          '--d-verified-bg': isLight ? 'rgba(5, 150, 105, 0.10)' : 'rgba(16, 185, 129, 0.14)',
          '--d-verified-border': isLight ? 'rgba(5, 150, 105, 0.32)' : 'rgba(52, 211, 153, 0.36)',
        }
      : {
          '--d-panel-bg': isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(28, 30, 38, 0.96)',
          '--d-pill-bg': isLight ? 'rgba(255, 255, 255, 0.90)' : 'rgba(28, 30, 38, 0.90)',
          '--d-card-bg': isLight ? '#F5F7FA' : '#242733',
          '--d-fg': isLight ? '#181C24' : '#E5E9F0',
          '--d-muted': isLight ? '#647084' : '#9AA3B5',
          '--d-border': isLight ? '#DFE4EE' : '#35394A',
          '--d-accent': '#4F6DF5',
          '--d-accent-fg': '#FFFFFF',
          '--d-accent-soft': 'rgba(79, 109, 245, 0.16)',
          '--d-hover': isLight ? '#ECEFF5' : '#2F3344',
          '--d-shadow': '0 10px 30px rgba(0, 0, 0, 0.24)',
          '--d-aurora-a': 'transparent',
          '--d-aurora-b': 'transparent',
          '--d-aurora-c': 'transparent',
          '--d-spotlight': 'transparent',
          '--d-ripple': 'rgba(79, 109, 245, 0.3)',
        };
    if (active && active.id === 'midnight') {
      vars['--d-panel-bg'] = 'rgba(11, 12, 15, 0.90)';
      vars['--d-pill-bg'] = 'rgba(16, 17, 21, 0.86)';
      vars['--d-card-bg'] = 'rgba(24, 25, 30, 0.82)';
      vars['--d-border'] = 'rgba(255, 255, 255, 0.15)';
    }
    if (active && active.id === 'warm-obsidian') {
      vars['--d-panel-bg'] = 'rgba(28, 26, 23, 0.96)';
      vars['--d-pill-bg'] = 'rgba(28, 26, 23, 0.90)';
    }
    if (active && active.id === 'frosted-ceramic') {
      vars['--d-panel-bg'] = 'rgba(255, 255, 255, 0.95)';
      vars['--d-pill-bg'] = 'rgba(255, 255, 255, 0.90)';
    }
    if (active && active.id === 'storm-glass') {
      vars['--d-panel-bg'] = 'rgba(15, 23, 33, 0.84)';
      vars['--d-pill-bg'] = 'rgba(255, 255, 255, 0.12)';
      vars['--d-card-bg'] = 'rgba(255, 255, 255, 0.08)';
      vars['--d-border'] = 'rgba(255, 255, 255, 0.18)';
    }
    if (active && active.id === 'crimson-ink') {
      vars['--d-panel-bg'] = 'rgba(250, 249, 247, 0.96)';
      vars['--d-pill-bg'] = 'rgba(255, 255, 255, 0.94)';
      vars['--d-card-bg'] = '#FFFFFF';
      vars['--d-border'] = 'rgba(10, 10, 12, 0.24)';
    }
    for (const [k, v] of Object.entries(vars)) {
      host.style.setProperty(k, v);
    }
  }

  function cleanupComposerInlineWidgets() {
    document.querySelectorAll('[data-agy-injected]').forEach((el) => el.remove());
    lastInlineTelSig = '';
    lastInlineEffSig = '';
    lastCtxStripSig = '';
  }

  function syncComposerInlineWidgets() {
    if (!state.showVial || state.theme === 'native') {
      cleanupComposerInlineWidgets();
      return;
    }
    const footer = document.querySelector('.surface-composer-card .agy-composer-footer');
    if (!footer || footer.children.length < 2) return;
    const leftGroup = footer.children[0];
    const rightGroup = footer.children[1];
    if (!leftGroup || !rightGroup) return;

    isUpdatingInjected = true;
    try {
      // 1. 输入框左侧：紧跟模型选择器后的快捷光学推理强度胶囊
      const effInfo = readNativeModelEffort();
      const effSig = effInfo.levelKey + '|' + effInfo.modelName;
      let effBtn = leftGroup.querySelector('[data-agy-injected="effort-chip"]');
      if (!effBtn) {
        effBtn = document.createElement('button');
        effBtn.type = 'button';
        effBtn.className = 'agy-inline-effort';
        effBtn.setAttribute('data-agy-injected', 'effort-chip');
        effBtn.setAttribute('data-agy-no-i18n', '1');
        effBtn.title = '快捷调整推理强度（Alt+Shift+E）';
        effBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleEffortCard(effBtn);
        });
        const modelTrig = leftGroup.querySelector('[data-testid="model-selector-trigger"]');
        if (modelTrig && modelTrig.parentElement === leftGroup) {
          modelTrig.insertAdjacentElement('afterend', effBtn);
        } else {
          leftGroup.appendChild(effBtn);
        }
        lastInlineEffSig = '';
      }
      if (effSig !== lastInlineEffSig) {
        lastInlineEffSig = effSig;
        effBtn.setAttribute('data-level', effInfo.levelKey);
        const bars = effInfo.levelObj.bars;
        effBtn.innerHTML =
          '<span class="agy-ef-bars">' +
            '<span class="agy-ef-bar' + (bars >= 1 ? ' on' : '') + '" style="height:4px"></span>' +
            '<span class="agy-ef-bar' + (bars >= 2 ? ' on' : '') + '" style="height:6px"></span>' +
            '<span class="agy-ef-bar' + (bars >= 3 ? ' on' : '') + '" style="height:8px"></span>' +
            '<span class="agy-ef-bar' + (bars >= 4 ? ' on' : '') + '" style="height:10px"></span>' +
          '</span>' +
          '<span>推理 · ' + effInfo.levelObj.label + '</span>';
      }

      // 2. 输入框右侧：发送/权限按钮左侧的实时速率 + 缓存命中 + 环形上下文遥测条
      const pct = Math.min(100, Math.max(0, Math.round(telemetry.pct || 0)));
      const tpsTxt = telemetry.tps > 0 ? (telemetry.tps.toFixed(1) + ' tok/s') : (telemetry.isStreaming ? '生成中...' : '待命');
      const cacheTxt = telemetry.source === 'transcript'
        ? ('缓存命中 <strong>' + telemetry.cacheHitPct.toFixed(1) + '%</strong>')
        : ('上下文估算');
      const telSig = tpsTxt + '|' + cacheTxt + '|' + pct + '|' + (telemetry.isStreaming ? '1' : '0');

      let telBtn = rightGroup.querySelector('[data-agy-injected="composer-telemetry"]');
      if (!telBtn) {
        telBtn = document.createElement('button');
        telBtn.type = 'button';
        telBtn.className = 'agy-inline-telemetry';
        telBtn.setAttribute('data-agy-injected', 'composer-telemetry');
        telBtn.setAttribute('data-agy-no-i18n', '1');
        telBtn.title = '查看上下文液位、缓存命中与 5h 配额池（Alt+Shift+Q）';
        telBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          panelOpen = false;
          effortCardOpen = false;
          vialCardOpen = !vialCardOpen;
          if (vialCardOpen) refreshRemoteTelemetry();
          renderDock();
        });
        rightGroup.insertBefore(telBtn, rightGroup.firstChild);
        lastInlineTelSig = '';
      }
      if (telSig !== lastInlineTelSig) {
        lastInlineTelSig = telSig;
        const ringR = 5.5;
        const ringC = 2 * Math.PI * ringR;
        const dashOffset = (ringC * (1 - pct / 100)).toFixed(2);
        const ringStroke = pct >= 80 ? '#FF9AA8' : (pct >= 55 ? '#FFE39A' : '#60A5FA');
        telBtn.innerHTML =
          '<span class="agy-tel-tps">' + tpsTxt + '</span>' +
          '<span class="agy-tel-dot agy-tel-sep1">·</span>' +
          '<span class="agy-tel-cache">' + cacheTxt + '</span>' +
          '<span class="agy-tel-dot">·</span>' +
          '<span class="agy-tel-ring">' +
            '<svg width="14" height="14" viewBox="0 0 14 14" style="transform:rotate(-90deg);flex-shrink:0;">' +
              '<circle cx="7" cy="7" r="' + ringR + '" fill="none" stroke="currentColor" stroke-opacity="0.20" stroke-width="1.8" />' +
              '<circle cx="7" cy="7" r="' + ringR + '" fill="none" stroke="' + ringStroke + '" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="' + ringC.toFixed(2) + '" stroke-dashoffset="' + dashOffset + '" />' +
            '</svg>' +
            '<span>' + pct + '%</span>' +
          '</span>';
      }

      // 3. 输入框正下方：上下文窗口占用百分比与三段微光进度条
      const card = footer.closest('.surface-composer-card');
      const cardParent = card && card.parentElement;
      if (card && cardParent) {
        let strip = cardParent.querySelector('[data-agy-injected="composer-ctx-strip"]');
        if (!strip) {
          strip = document.createElement('div');
          strip.className = 'agy-composer-ctx-strip';
          strip.setAttribute('data-agy-injected', 'composer-ctx-strip');
          strip.setAttribute('data-agy-no-i18n', '1');
          strip.setAttribute('role', 'button');
          strip.setAttribute('tabindex', '0');
          strip.title = '当前上下文窗口占用百分比（点击展开硼硅玻璃全息遥测与 5h 配额池）';
          strip.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            panelOpen = false;
            effortCardOpen = false;
            vialCardOpen = !vialCardOpen;
            if (vialCardOpen) refreshRemoteTelemetry();
            renderDock();
          });
          card.insertAdjacentElement('afterend', strip);
          lastCtxStripSig = '';
        }
        const pctExact = Math.min(100, Math.max(0, Number(telemetry.pct) || 0));
        const usedStr = formatCompactNum(telemetry.estTokens);
        const primaryPool = (telemetry.pools && telemetry.pools[0]) || { remainingPct: 100 };
        const bd = telemetry.breakdown || { system: 0, conversation: telemetry.estTokens, tools: 0 };
        const maxWin = 512000;
        const sysW = Math.min(100, (bd.system / maxWin) * 100);
        const convW = Math.min(100 - sysW, (bd.conversation / maxWin) * 100);
        const toolW = Math.min(100 - sysW - convW, (bd.tools / maxWin) * 100);
        const stripSig = usedStr + '|' + pctExact.toFixed(1) + '|' + telemetry.cacheHitPct.toFixed(1) + '|' + primaryPool.remainingPct + '|' + telemetry.source;
        if (stripSig !== lastCtxStripSig) {
          lastCtxStripSig = stripSig;
          const dotColor = pctExact >= 80 ? '#FF9AA8' : (pctExact >= 55 ? '#FFE39A' : '#60A5FA');
          const rightInfo = pctExact >= 80
            ? '<span class="agy-ctx-warn">上下文偏高 · 建议 /compact</span>'
            : (telemetry.source === 'transcript'
                ? ('<span>缓存命中 <strong>' + telemetry.cacheHitPct.toFixed(1) + '%</strong></span><span>·</span><span>5h 余量 ' + primaryPool.remainingPct + '%</span>')
                : ('<span>实时估算 · 5h 余量 ' + primaryPool.remainingPct + '%</span>'));
          strip.innerHTML =
            '<span class="agy-ctx-left">' +
              '<span class="agy-ctx-dot" style="background:' + dotColor + ';box-shadow:0 0 8px ' + dotColor + ';"></span>' +
              '<span>上下文窗口</span>' +
              '<span class="agy-ctx-pct">' + pctExact.toFixed(1) + '%</span>' +
              '<span style="opacity:0.72;">(' + usedStr + ' / 512k)</span>' +
            '</span>' +
            '<span class="agy-ctx-bar">' +
              '<span class="agy-ctx-seg" style="width:' + sysW.toFixed(2) + '%;background:#60A5FA;"></span>' +
              '<span class="agy-ctx-seg" style="width:' + convW.toFixed(2) + '%;background:#A78BFA;"></span>' +
              '<span class="agy-ctx-seg" style="width:' + toolW.toFixed(2) + '%;background:#38BDF8;"></span>' +
            '</span>' +
            '<span class="agy-ctx-right">' + rightInfo + '</span>';
        }
      }
    } finally {
      isUpdatingInjected = false;
    }
  }

  function positionEffortCard(anchorEl) {
    const target = anchorEl || document.querySelector('[data-agy-injected="effort-chip"]') || document.querySelector('[data-testid="model-selector-trigger"]');
    if (target) {
      const rc = target.getBoundingClientRect();
      const cardW = 336;
      const left = Math.min(window.innerWidth - cardW - 14, Math.max(14, rc.left));
      const bottom = Math.max(18, window.innerHeight - rc.top + 10);
      effortCard.style.left = left + 'px';
      effortCard.style.bottom = bottom + 'px';
      effortCard.style.top = 'auto';
      effortCard.style.right = 'auto';
    } else {
      effortCard.style.left = '50%';
      effortCard.style.bottom = '96px';
      effortCard.style.transform = 'translateX(-50%)';
    }
  }

  function toggleEffortCard(anchorEl) {
    panelOpen = false;
    vialCardOpen = false;
    effortCardOpen = !effortCardOpen;
    if (effortCardOpen) {
      positionEffortCard(anchorEl);
    }
    renderEffortCard();
    renderDock();
  }

  function getEffortLevelColor(key) {
    return key === 'extra-high' ? '#C084FC' : (key === 'high' ? '#38BDF8' : (key === 'medium' ? '#94A3B8' : '#E2E8F0'));
  }

  function resolveEffortFromPct(pct) {
    if (pct < 37.5) return EFFORT_LEVELS[0];
    if (pct < 62.5) return EFFORT_LEVELS[1];
    if (pct < 87.5) return EFFORT_LEVELS[2];
    return EFFORT_LEVELS[3];
  }

  function calcEffortDragState(track, clientX) {
    const rc = track.getBoundingClientRect();
    const width = Math.max(40, rc.width);
    const minPct = Math.min(25, Math.max(8, (24 / width) * 100));
    const pointerOffset = clientX - rc.left + 12;
    const visualPct = Math.max(minPct, Math.min(100, (pointerOffset / width) * 100));
    const levelObj = resolveEffortFromPct(visualPct);
    return { visualPct, levelObj };
  }

  function updateEffortCardPreview(visualPct, lv) {
    const track = effortCard.querySelector('#agy-effort-track');
    if (!track || !lv) return;
    const fill = track.querySelector('.effort-fill');
    const knob = track.querySelector('.effort-knob');
    const levelColor = getEffortLevelColor(lv.key);
    track.setAttribute('data-level', lv.key);
    track.setAttribute('aria-valuenow', String(lv.bars));
    track.setAttribute('aria-valuetext', lv.label + ' (' + lv.en + ')');
    if (fill) fill.style.width = visualPct.toFixed(2) + '%';
    if (knob) knob.style.left = visualPct.toFixed(2) + '%';
    const nameEl = effortCard.querySelector('.effort-level-name');
    if (nameEl) {
      nameEl.style.color = levelColor;
      nameEl.textContent = lv.label + ' (' + lv.en + ')' + (effortSwitching ? ' · 同步中...' : '');
    }
    const badgeEl = effortCard.querySelector('.effort-pill-badge');
    if (badgeEl) {
      badgeEl.style.borderColor = levelColor;
      badgeEl.style.color = levelColor;
      badgeEl.textContent = lv.en;
    }
    const descEl = effortCard.querySelector('.effort-desc');
    if (descEl) descEl.textContent = lv.desc;
    effortCard.querySelectorAll('.effort-stop-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-effort-key') === lv.key);
    });
  }

  function renderEffortCard() {
    effortCard.className = 'effort-card' + (effortCardOpen ? ' open' : '');
    if (!effortCardOpen || effortDragging) return;
    const info = readNativeModelEffort();
    const pendingObj = effortPendingKey ? EFFORT_LEVELS.find((l) => l.key === effortPendingKey) : null;
    const lv = pendingObj || info.levelObj;
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const levelColor = getEffortLevelColor(lv.key);

    const stopsHtml = EFFORT_LEVELS.map((item) =>
      '<button type="button" class="effort-stop-btn' + (item.key === lv.key ? ' active' : '') + '" data-effort-key="' + item.key + '">' +
        item.label + ' · ' + item.en +
      '</button>'
    ).join('');

    effortCard.innerHTML =
      '<div class="effort-head">' +
        '<div>' +
          '<div class="effort-model">✦ ' + esc(info.modelName) + '</div>' +
          '<div class="effort-desc">' + lv.desc + '</div>' +
        '</div>' +
        '<span class="effort-pill-badge" style="border-color:' + levelColor + ';color:' + levelColor + ';">' + lv.en + '</span>' +
      '</div>' +
      '<div class="effort-slider-box">' +
        '<div class="effort-slider-top">' +
          '<span style="color:var(--d-muted);">推理等级</span>' +
          '<span class="effort-level-name" style="color:' + levelColor + ';">' + lv.label + ' (' + lv.en + ')' + (effortSwitching ? ' · 同步中...' : '') + '</span>' +
        '</div>' +
        '<div class="effort-track" id="agy-effort-track" role="slider" tabindex="0" aria-label="推理等级滑块" aria-valuemin="1" aria-valuemax="4" aria-valuenow="' + lv.bars + '" aria-valuetext="' + lv.label + ' (' + lv.en + ')" data-level="' + lv.key + '" title="按住左右拖动切换推理强度">' +
          '<div class="effort-fill" style="width:' + lv.pct + '%;"></div>' +
          '<div class="effort-knob" style="left:' + lv.pct + '%;"></div>' +
        '</div>' +
        '<div class="effort-stops">' + stopsHtml + '</div>' +
      '</div>' +
      '<div class="row" style="font-size:10.5px;color:var(--d-muted);">' +
        '<span>按住滑块拖动切换 · 面板常驻不自动退出</span>' +
        '<button type="button" class="mini-act-btn" data-effort-act="open-native">切换模型 ↗</button>' +
      '</div>';
  }

  async function switchNativeEffort(targetKey) {
    if (effortSwitching) return;
    const targetObj = EFFORT_LEVELS.find((l) => l.key === targetKey);
    const trig = document.querySelector('[data-testid="model-selector-trigger"]');
    if (!targetObj || !trig) {
      showToast('未检测到当前窗口的模型选择器');
      return;
    }
    const info = readNativeModelEffort();
    effortPendingKey = targetKey;
    effortSwitching = true;
    effortInternalEscape = true;
    updateEffortCardPreview(targetObj.pct, targetObj);

    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    document.documentElement.classList.add('agy-silent-menu-pick');
    try {
      trig.click();
      await sleep(140);
      const rootMenu = document.querySelector('[role="menu"]');
      if (!rootMenu) {
        showToast('模型菜单当前不可用（请等待本轮输出或点击模型按钮）');
        return;
      }
      const items = Array.from(rootMenu.querySelectorAll('[role="menuitem"]'));
      const modelPrefix = info.modelName.toLowerCase();
      let modelItem = items.find((el) => (el.innerText || '').trim().toLowerCase().startsWith(modelPrefix));
      if (!modelItem) modelItem = items[0];
      if (!modelItem) {
        showToast('未在模型菜单中找到当前模型项');
        return;
      }
      modelItem.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
      modelItem.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
      modelItem.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      modelItem.focus();
      modelItem.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await sleep(190);

      const radios = Array.from(document.querySelectorAll('[role="menuitemradio"]'));
      const matched = radios.find((r) => {
        const txt = (r.innerText || '').trim().toLowerCase();
        return targetObj.aliases.some((a) => txt === a.toLowerCase());
      });

      if (matched) {
        matched.click();
        await sleep(120);
        showToast('推理强度已切换：' + targetObj.label + ' (' + targetObj.en + ')');
      } else {
        const avail = radios.map((r) => (r.innerText || '').trim()).filter(Boolean).join(' / ');
        showToast(avail ? ('当前模型支持档位：' + avail) : '当前模型暂不支持多档推理强度');
      }
    } finally {
      effortInternalEscape = true;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(60);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(30);
      document.documentElement.classList.remove('agy-silent-menu-pick');
      effortInternalEscape = false;
      effortPendingKey = '';
      effortSwitching = false;
      renderEffortCard();
      syncComposerInlineWidgets();
    }
  }

  function onEffortTrackPointerDown(e) {
    if (e.button !== 0 || effortSwitching) return;
    const track = e.target && e.target.closest ? e.target.closest('#agy-effort-track') : null;
    if (!track) return;
    e.preventDefault();
    e.stopPropagation();
    effortDragging = true;
    effortDragPointerId = e.pointerId;
    track.classList.add('dragging');
    try { track.setPointerCapture(e.pointerId); } catch (_) {}
    const snap = calcEffortDragState(track, e.clientX);
    effortDragPreviewKey = snap.levelObj.key;
    updateEffortCardPreview(snap.visualPct, snap.levelObj);
  }

  function onEffortTrackPointerMove(e) {
    if (!effortDragging) return;
    if (effortDragPointerId !== null && e.pointerId !== effortDragPointerId) return;
    const track = effortCard.querySelector('#agy-effort-track');
    if (!track) {
      effortDragging = false;
      effortDragPointerId = null;
      return;
    }
    e.preventDefault();
    const snap = calcEffortDragState(track, e.clientX);
    effortDragPreviewKey = snap.levelObj.key;
    updateEffortCardPreview(snap.visualPct, snap.levelObj);
  }

  function onEffortTrackPointerUp(e) {
    if (!effortDragging) return;
    if (effortDragPointerId !== null && e.pointerId !== effortDragPointerId) return;
    const track = effortCard.querySelector('#agy-effort-track');
    effortDragging = false;
    effortJustDraggedUntil = Date.now() + 180;
    const pid = effortDragPointerId;
    effortDragPointerId = null;
    if (track) {
      track.classList.remove('dragging');
      if (pid !== null) {
        try { track.releasePointerCapture(pid); } catch (_) {}
      }
      const snap = typeof e.clientX === 'number'
        ? calcEffortDragState(track, e.clientX)
        : { levelObj: EFFORT_LEVELS.find((l) => l.key === effortDragPreviewKey) || readNativeModelEffort().levelObj };
      const finalLv = snap.levelObj;
      effortDragPreviewKey = '';
      // 松手后启用弹性缓动，吸附到目标档位刻度
      updateEffortCardPreview(finalLv.pct, finalLv);
      const currentKey = readNativeModelEffort().levelKey;
      if (finalLv.key !== currentKey) {
        switchNativeEffort(finalLv.key);
      }
    } else {
      effortDragPreviewKey = '';
    }
  }

  effortCard.addEventListener('pointerdown', onEffortTrackPointerDown);

  effortCard.addEventListener('keydown', (e) => {
    const track = e.target && e.target.closest ? e.target.closest('#agy-effort-track') : null;
    if (!track || effortSwitching) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    e.stopPropagation();
    const curKey = effortPendingKey || readNativeModelEffort().levelKey;
    const curIdx = Math.max(0, EFFORT_LEVELS.findIndex((l) => l.key === curKey));
    const nextIdx = Math.min(EFFORT_LEVELS.length - 1, Math.max(0, curIdx + (e.key === 'ArrowRight' ? 1 : -1)));
    if (nextIdx !== curIdx) {
      switchNativeEffort(EFFORT_LEVELS[nextIdx].key);
    }
  });

  async function openNativeUsageView() {
    const trig = document.querySelector('[data-testid="model-selector-trigger"]');
    if (!trig) {
      showToast('未找到原生模型用量入口');
      return;
    }
    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    trig.click();
    await sleep(160);
    const usageItem = document.querySelector('[data-testid="model-selector-view-usage"]');
    if (usageItem) {
      usageItem.click();
      vialCardOpen = false;
      renderDock();
    } else {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      showToast('未在模型菜单中找到官方用量入口');
    }
  }

  effortCard.addEventListener('click', (e) => {
    const stopBtn = e.target.closest('[data-effort-key]');
    if (stopBtn) {
      e.stopPropagation();
      switchNativeEffort(stopBtn.getAttribute('data-effort-key'));
      return;
    }
    const actBtn = e.target.closest('[data-effort-act]');
    if (actBtn && actBtn.getAttribute('data-effort-act') === 'open-native') {
      effortCardOpen = false;
      renderEffortCard();
      const trig = document.querySelector('[data-testid="model-selector-trigger"]');
      if (trig) trig.click();
      return;
    }
  });

  topQuotaPill.addEventListener('click', () => {
    panelOpen = false;
    effortCardOpen = false;
    renderEffortCard();
    vialCardOpen = !vialCardOpen;
    if (vialCardOpen) refreshRemoteTelemetry();
    renderDock();
  });

  vialCard.addEventListener('click', async (e) => {
    const tabBtn = e.target.closest('[data-holo-tab]');
    if (tabBtn) {
      vialTab = tabBtn.getAttribute('data-holo-tab') || 'quota';
      renderVial();
      return;
    }
    const actBtn = e.target.closest('[data-holo-act]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-holo-act');
    if (act === 'close') {
      vialCardOpen = false;
      renderDock();
    } else if (act === 'refresh') {
      await refreshRemoteTelemetry();
      showToast('已刷新本地遥测与 5h 配额统计');
    } else if (act === 'official-usage') {
      await openNativeUsageView();
    } else if (act === 'open-brain') {
      const r = await callNativeBridge('open-brain-dir', {});
      showToast(r && r.ok ? '已打开本地轨迹缓存目录' : ((r && r.error) || '打开目录失败'));
    } else if (act === 'clean-scratch') {
      const r = await callNativeBridge('clean-scratch', {});
      if (r && r.ok) {
        showToast(r.removedFiles > 0 ? ('已安全清理 ' + r.removedFiles + ' 个临时文件（释放 ' + r.freedMb + ' MB）') : '临时 scratch 缓存已非常干净');
        await refreshRemoteTelemetry();
      } else {
        showToast((r && r.error) || '清理失败');
      }
    } else if (act === 'open-effort') {
      vialCardOpen = false;
      renderDock();
      toggleEffortCard();
    }
  });

  function renderVial() {
    vialBtn.classList.toggle('hidden', !state.showVial);
    topQuotaPill.classList.toggle('hidden', !state.showVial || state.theme === 'native');
    vialCard.className = 'vial-card' + (vialCardOpen && state.showVial ? ' open' : '');
    if (!state.showVial) return;

    const active = PAYLOAD.themes[state.theme];
    const pct = Math.min(100, Math.max(0, Number(telemetry.pct) || 0));
    const pctRound = Math.round(pct);
    let liquidColor = active ? active.tokens.vialLiquid : '#4F6DF5';
    let liquidDeep = active ? active.tokens.vialLiquidDeep : '#7C5CFA';
    if (pct >= 80) {
      liquidColor = active ? active.tokens.error : '#F38BA8';
      liquidDeep = liquidColor;
    } else if (pct >= 55) {
      liquidColor = active ? active.tokens.warning : '#F9E2AF';
      liquidDeep = liquidColor;
    }

    const yLevel = Math.round(22 - (pct / 100) * 18);
    vialBtn.innerHTML =
      '<span class="vial-glass">' +
        '<svg class="vial-svg" viewBox="0 0 16 22" preserveAspectRatio="none">' +
          '<path class="vial-wave-back" d="M0 ' + (yLevel + 1) + ' Q4 ' + (yLevel - 1) + ' 8 ' + (yLevel + 1) + ' T16 ' + (yLevel + 1) + ' T32 ' + (yLevel + 1) + ' L32 24 L0 24 Z" fill="' + liquidDeep + '" />' +
          '<path class="vial-wave" d="M0 ' + yLevel + ' Q4 ' + (yLevel + 2) + ' 8 ' + yLevel + ' T16 ' + yLevel + ' T32 ' + yLevel + ' L32 24 L0 24 Z" fill="' + liquidColor + '" />' +
        '</svg>' +
      '</span>' +
      '<span>' + pctRound + '%</span>';

    // 顶栏右上角常驻 5h 额度 & 缓存命中迷你胶囊
    const primaryPool = (telemetry.pools && telemetry.pools[0]) || { remainingPct: 100, resetText: 'READY' };
    const topCacheStr = telemetry.source === 'transcript' ? ('缓存 ' + telemetry.cacheHitPct.toFixed(0) + '%') : ('上下文 ' + pctRound + '%');
    topQuotaPill.innerHTML =
      '<span class="top-quota-bar"><span class="top-quota-bar-fill" style="width:' + primaryPool.remainingPct + '%;"></span></span>' +
      '<span>5h ' + primaryPool.remainingPct + '%</span>' +
      '<span class="top-quota-muted">· ' + topCacheStr + '</span>';

    if (!vialCardOpen) return;

    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const effInfo = readNativeModelEffort();
    const tubeFillY = Math.round(148 - (Math.max(4, pct) / 100) * 138);
    const kTokens = formatCompactNum(telemetry.estTokens);
    const bd = telemetry.breakdown || { system: 0, conversation: telemetry.estTokens, tools: 0 };
    const bdSum = Math.max(1, bd.system + bd.conversation + bd.tools);
    const sysPct = Math.round((bd.system / bdSum) * 100);
    const convPct = Math.round((bd.conversation / bdSum) * 100);
    const toolPct = Math.max(0, 100 - sysPct - convPct);

    const verifiedBadge = telemetry.source === 'transcript'
      ? '<span class="holo-badge-verified">VERIFIED</span>'
      : '<span class="pill-badge">DOM 估算</span>';
    const modelLine = telemetry.model
      ? (esc(effInfo.modelName) + ' → ' + esc(telemetry.model))
      : esc(effInfo.modelName);

    let rightHtml = '';
    if (vialTab === 'activity') {
      const tr = telemetry.trajectory || {};
      const adv = tr.adventure || { level: 1, rank: 'F', title: '见习冒险者', color: '#94A3B8', expPct: 0 };
      const streakLabel = (tr.streakDays || 0) > 0 ? ('连战 ' + tr.streakDays + ' 日') : '营地休整';
      const cells = (tr.heatmap || []).map((c) =>
        '<span class="hm-cell l' + c.level + '" title="' + esc(c.date) + ' · 行动 ' + c.count + ' 回合"></span>'
      ).join('');
      rightHtml =
        '<div class="holo-box">' +
          '<div class="holo-row"><span style="color:var(--d-muted);">✦ 异界远征历 · 近 28 日</span><span class="pill-badge">' + streakLabel + '</span></div>' +
          '<div class="heatmap-grid">' + (cells || '<span class="row-sub">尚未踏出新手村</span>') + '</div>' +
          '<div class="adv-hero-row">' +
            '<div class="milestone-hero"><span class="adv-lv">Lv.' + (adv.level || 1) + '</span><span>' + esc(adv.title || '见习冒险者') + '</span></div>' +
            '<span class="adv-rank-badge" style="color:' + esc(adv.color || '#A78BFA') + ';">RANK ' + esc(adv.rank || 'F') + '</span>' +
          '</div>' +
          '<div class="adv-exp-row">' +
            '<div class="adv-exp-track"><div class="adv-exp-fill" style="width:' + Math.max(4, adv.expPct || 0) + '%;background:' + esc(adv.color || '#A78BFA') + ';color:' + esc(adv.color || '#A78BFA') + ';"></div></div>' +
            '<span class="adv-exp-text">EXP ' + (adv.expPct || 0) + '% → Lv.' + ((adv.level || 1) + 1) + '</span>' +
          '</div>' +
          '<div class="milestone-sub">累计咏唱 ' + formatCompactNum(tr.totalTokens) + ' 魔力（共鸣减耗 ' + formatCompactNum(tr.totalCachedTokens) + '）· ' + (tr.totalMessages || 0) + ' 回合 · ' + (tr.sessions || 0) + ' 场委托</div>' +
          (tr.topModelDisplay ? '<div class="holo-kv-strip"><span>契约伙伴</span><strong>' + esc(tr.topModelDisplay) + '</strong></div>' : '') +
        '</div>';
    } else {
      const poolsHtml = (telemetry.pools || []).map((p) =>
        '<div class="pool-item">' +
          '<div class="pool-head">' +
            '<span class="pool-name"><span style="color:' + p.color + ';">✦</span>' + esc(p.label) + '</span>' +
            '<span class="pool-meta"><strong>' + p.remainingPct + '%</strong><span class="pool-reset">· ' + esc(p.resetText) + '</span></span>' +
          '</div>' +
          '<div class="pool-track"><div class="pool-fill" style="width:' + p.remainingPct + '%;background:' + p.color + ';color:' + p.color + ';"></div></div>' +
        '</div>'
      ).join('');

      rightHtml =
        '<div class="holo-box">' +
          '<div class="holo-row"><span style="color:var(--d-muted);">真实模型采样验真</span>' + verifiedBadge + '</div>' +
          '<div class="holo-model-line" title="' + modelLine + '">' + modelLine + '</div>' +
          '<div class="holo-kv-strip">' +
            '<span>缓存命中 <strong>' + (telemetry.source === 'transcript' ? (telemetry.cacheHitPct.toFixed(1) + '%') : '--') + '</strong></span>' +
            '<span>TPS <strong>' + (telemetry.tps > 0 ? (telemetry.tps.toFixed(1) + ' tok/s') : '--') + '</strong></span>' +
            '<span>耗时 <strong>' + (telemetry.ttftSec > 0 ? (telemetry.ttftSec + 's') : '--') + '</strong></span>' +
          '</div>' +
        '</div>' +
        '<div class="holo-box">' +
          '<div class="holo-row"><span style="font-weight:600;">上下文光谱</span><span style="font-family:ui-monospace,Consolas,monospace;">' + kTokens + ' / 512k · ' + pct.toFixed(1) + '%</span></div>' +
          '<div class="spectrum-bar">' +
            '<div class="spectrum-seg" style="width:' + sysPct + '%;background:#60A5FA;"></div>' +
            '<div class="spectrum-seg" style="width:' + convPct + '%;background:#A78BFA;"></div>' +
            '<div class="spectrum-seg" style="width:' + toolPct + '%;background:#38BDF8;"></div>' +
          '</div>' +
          '<div class="breakdown-list">' +
            '<div class="breakdown-item"><span class="breakdown-l"><span class="breakdown-dot" style="background:#60A5FA;"></span>系统规则 System</span><span class="breakdown-v">' + formatCompactNum(bd.system) + '</span></div>' +
            '<div class="breakdown-item"><span class="breakdown-l"><span class="breakdown-dot" style="background:#A78BFA;"></span>对话轮次 Conversation</span><span class="breakdown-v">' + formatCompactNum(bd.conversation) + '</span></div>' +
            '<div class="breakdown-item"><span class="breakdown-l"><span class="breakdown-dot" style="background:#38BDF8;"></span>工具与子代理 Tools</span><span class="breakdown-v">' + formatCompactNum(bd.tools) + '</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="holo-box">' +
          '<div class="holo-row"><span style="font-weight:600;">5h 模型配额池</span><button type="button" class="mini-act-btn" data-holo-act="official-usage">官方用量 ↗</button></div>' +
          '<div class="pool-list">' + poolsHtml + '</div>' +
        '</div>';
    }

    const st = telemetry.storage || { totalMb: 0, scratchMb: 0, scratchFiles: 0 };
    vialCard.innerHTML =
      '<div class="holo-top">' +
        '<div class="holo-tabs">' +
          '<button type="button" class="holo-tab' + (vialTab === 'quota' ? ' active' : '') + '" data-holo-tab="quota">遥测与配额</button>' +
          '<button type="button" class="holo-tab' + (vialTab === 'activity' ? ' active' : '') + '" data-holo-tab="activity">冒险日志</button>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:5px;">' +
          '<button type="button" class="mini-act-btn" data-holo-act="open-effort">✦ 推理:' + effInfo.levelObj.label + '</button>' +
          '<button type="button" class="mini-act-btn" data-holo-act="refresh" title="刷新遥测">↻</button>' +
          '<button type="button" class="icon-btn" data-holo-act="close" title="关闭">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="holo-body">' +
        '<div class="holo-vial-col">' +
          '<div class="holo-vial-head"><span>512K</span><strong>' + pct.toFixed(1) + '%</strong></div>' +
          '<div class="holo-tube-wrap">' +
            '<div class="holo-tube">' +
              '<svg class="vial-svg" viewBox="0 0 34 148" preserveAspectRatio="none">' +
                '<defs>' +
                  '<linearGradient id="agyTubeGrad" x1="0" y1="0" x2="0" y2="1">' +
                    '<stop offset="0%" stop-color="' + liquidColor + '" stop-opacity="0.95" />' +
                    '<stop offset="100%" stop-color="' + liquidDeep + '" stop-opacity="0.98" />' +
                  '</linearGradient>' +
                '</defs>' +
                '<path class="vial-wave-back" d="M0 ' + (tubeFillY + 2) + ' Q8 ' + (tubeFillY - 2) + ' 17 ' + (tubeFillY + 2) + ' T34 ' + (tubeFillY + 2) + ' T68 ' + (tubeFillY + 2) + ' L68 152 L0 152 Z" fill="' + liquidDeep + '" />' +
                '<path class="vial-wave" d="M0 ' + tubeFillY + ' Q8 ' + (tubeFillY + 3) + ' 17 ' + tubeFillY + ' T34 ' + tubeFillY + ' T68 ' + tubeFillY + ' L68 152 L0 152 Z" fill="url(#agyTubeGrad)" />' +
                '<circle class="vial-bubble" cx="11" cy="138" r="1.6" fill="#FFFFFF" />' +
                '<circle class="vial-bubble-b" cx="23" cy="140" r="1.2" fill="#FFFFFF" />' +
              '</svg>' +
            '</div>' +
            '<div class="holo-ticks"><span>384k</span><span>256k</span><span>128k</span></div>' +
          '</div>' +
          '<div class="holo-status-pill"><span class="holo-status-dot' + (telemetry.isStreaming ? '' : ' idle') + '"></span>' + (telemetry.isStreaming ? 'ACTIVE' : 'IDLE') + '</div>' +
        '</div>' +
        '<div class="holo-main-col">' + rightHtml + '</div>' +
      '</div>' +
      '<div class="holo-foot">' +
        '<span>本地轨迹 ' + st.totalMb + ' MB' + (st.scratchFiles > 0 ? ('（临时 ' + st.scratchFiles + ' 项）') : '') + '</span>' +
        '<div class="holo-foot-actions">' +
          '<button type="button" class="mini-act-btn" data-holo-act="open-brain">📂 目录</button>' +
          '<button type="button" class="mini-act-btn" data-holo-act="clean-scratch">🧹 清理临时</button>' +
        '</div>' +
      '</div>';
  }

  function inspectCssVars() {
    const html = document.documentElement;
    const cs = getComputedStyle(html);
    const out = {};
    for (let i = 0; i < cs.length; i++) {
      const prop = cs[i];
      if (prop.startsWith('--')) {
        const val = cs.getPropertyValue(prop).trim();
        if (val) out[prop] = val;
      }
    }
    return { tokenFormat: ORIG_META.tokenFormat, htmlClass: html.className, count: Object.keys(out).length, vars: out };
  }

  function renderDock() {
    applyDockPalette();
    updateOpticalLayerState();
    dockWrap.className = 'dock-wrap ' + state.dockCorner;
    panel.className = 'panel' + (panelOpen ? ' open' : '');
    renderVial();
    renderEffortCard();
    syncComposerInlineWidgets();

    const active = PAYLOAD.themes[state.theme];
    const dots = active ? active.swatches.slice(1, 4) : ['#89B4FA', '#54736A', '#D4956A'];
    triggerBtn.innerHTML =
      '<span class="dots">' +
      dots.map((hex) => '<span class="dot" style="background:' + hex + '"></span>').join('') +
      '</span>' +
      '<span>' + (active ? active.name : '原生默认') + '</span>' +
      '<span class="pill-badge">' + (state.langZh ? '中' : 'EN') + '</span>';

    const cardsHtml = PAYLOAD.themeOrder.map((id) => {
      const th = PAYLOAD.themes[id];
      const t = th.tokens;
      const isActive = state.theme === id;
      const isStorm = id === 'storm-glass';
      const isSilk = id === 'midnight';
      const isCrimson = id === 'crimson-ink';
      const winBg = isStorm
        ? 'background:radial-gradient(circle at 20% 20%, rgba(92,158,216,0.45), transparent 62%), radial-gradient(circle at 82% 78%, rgba(68,166,184,0.34), transparent 60%), linear-gradient(160deg, #0E1722 0%, #080E15 100%);'
        : isSilk
          ? 'background:#000000 radial-gradient(rgba(255,255,255,0.42) 1px, transparent 1.2px) 0 0/6px 6px;'
          : isCrimson
            ? 'background:linear-gradient(148deg, #FAF9F7 0%, #FAF9F7 56%, rgba(229,25,44,0.22) 60%, #FAF9F7 64%, #FAF9F7 100%);'
            : 'background:' + t.background + ';';
      const sideStyle = isStorm
        ? 'background:rgba(255,255,255,0.10);backdrop-filter:blur(8px);border-right:1px solid rgba(255,255,255,0.18);'
        : isSilk
          ? 'background:rgba(10,11,14,0.82);border-right:1px solid rgba(255,255,255,0.14);'
          : isCrimson
            ? 'background:#0A0A0C;border-right:1.5px solid #0A0A0C;'
            : 'background:' + t.sidebar + ';border-right:1px solid ' + t.border + ';';
      const bubbleStyle = isStorm
        ? 'background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.24);border-radius:6px;'
        : isSilk
          ? 'background:rgba(24,25,30,0.86);border:1px solid rgba(255,255,255,0.18);'
          : isCrimson
            ? 'background:#0D0D10;border-left:2.5px solid #E5192C;'
            : 'background:' + t.card + ';border:1px solid ' + t.border + ';';
      const codeStyle = isStorm
        ? 'background:rgba(8,14,22,0.62);border:1px solid rgba(255,255,255,0.18);border-radius:5px;'
        : isSilk
          ? 'background:rgba(8,9,11,0.92);border:1px solid rgba(255,255,255,0.14);'
          : isCrimson
            ? 'background:#0C0C0F;border-top:2px solid #E5192C;'
            : 'background:' + t.codeBg + ';border:1px solid ' + t.border + ';';
      return (
        '<button type="button" class="theme-card' + (th.wideCard ? ' wide' : '') + (isActive ? ' active' : '') + '" data-theme-id="' + id + '">' +
          '<div class="mini-window" style="' + winBg + '">' +
            '<div class="mini-side" style="' + sideStyle + '">' +
              '<div class="mini-pill" style="background:' + t.primary + '"></div>' +
              '<div class="mini-bar" style="background:' + t.mutedForeground + '"></div>' +
              '<div class="mini-bar" style="background:' + t.mutedForeground + ';width:54%"></div>' +
            '</div>' +
            '<div class="mini-main">' +
              '<div class="mini-bubble" style="' + bubbleStyle + '"></div>' +
              '<div class="mini-code" style="' + codeStyle + '">' +
                '<div class="mini-line" style="background:' + t.highlight + ';width:52%"></div>' +
                '<div class="mini-line" style="background:' + t.success + ';width:78%"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="card-meta">' +
            '<span class="card-name">' + th.order + '. ' + th.name + '</span>' +
            '<span class="card-key">' + th.shortcut + '</span>' +
          '</div>' +
          '<div class="card-tag">' + th.subtitle + '</div>' +
        '</button>'
      );
    }).join('');

    const optBtns = PAYLOAD.opticalLevels.map((o) =>
      '<button type="button" class="seg-btn' + (state.optical === o.id ? ' active' : '') + '" data-optical-id="' + o.id + '">' + o.label + '</button>'
    ).join('');

    const fontBtns = Object.values(PAYLOAD.fonts).map((f) =>
      '<button type="button" class="seg-btn' + (state.font === f.id ? ' active' : '') + '" data-font-id="' + f.id + '">' + f.label + '</button>'
    ).join('');

    const radiusBtns = Object.values(PAYLOAD.radii).map((r) =>
      '<button type="button" class="seg-btn' + (state.radius === r.id ? ' active' : '') + '" data-radius-id="' + r.id + '">' + r.label + '</button>'
    ).join('');

    const scaleBtns = PAYLOAD.scales.map((s) =>
      '<button type="button" class="seg-btn' + (String(state.scale) === String(s) ? ' active' : '') + '" data-scale-id="' + s + '">' + s + '%</button>'
    ).join('');

    const cornerLabels = { 'bottom-right': '右下角', 'top-right': '右上角', 'bottom-left': '左下角' };
    const bridgeStatus = hasNativeBridge() ? '本地桥接已就绪（右键目录 / HTML 渲染 / 划词译）' : '仅样式模式（请用守护进程开启桥接）';
    const updateSub = updateState.busy
      ? '正在连接 GitHub Releases 验签检查...'
      : (updateState.error
          ? ('检查异常：' + updateState.error)
          : (updateState.hasUpdate
              ? ('发现新版本 v' + updateState.latestVersion + '（点击右侧即可免重启热更新）')
              : (updateState.checked ? '当前已是最新版本 v3.6.4' : 'GitHub Releases 定时 SHA256 验签免重启更新')));
    const updateBtnLabel = updateState.busy
      ? '处理中...'
      : (updateState.hasUpdate ? ('热更新 v' + updateState.latestVersion) : '检查更新');

    panel.innerHTML =
      '<div class="head">' +
        '<div class="head-title"><span>Antigravity 美化汉化套件</span><span class="kbd">v3.6.4</span></div>' +
        '<button type="button" class="icon-btn" data-action="close" title="收起面板">×</button>' +
      '</div>' +
      '<div class="grid">' + cardsHtml + '</div>' +
      '<button type="button" class="native-btn' + (state.theme === 'native' ? ' active' : '') + '" data-theme-id="native">' +
        '<span>↺ 恢复官方原生默认样式</span>' +
        '<span class="kbd">Alt+0</span>' +
      '</button>' +
      '<div class="row"><span class="row-label">光学动效 <span class="kbd">Alt+Shift+O</span></span><div class="seg">' + optBtns + '</div></div>' +
      '<div class="chip-row">' +
        '<button type="button" class="chip-toggle' + (state.showVial ? ' on' : '') + '" data-action="toggle-vial">全息遥测条</button>' +
        '<button type="button" class="chip-toggle' + (state.codeFold ? ' on' : '') + '" data-action="toggle-fold">长代码折叠</button>' +
        '<button type="button" class="chip-toggle' + (state.autoFollowSystem ? ' on' : '') + '" data-action="toggle-auto">自动昼夜</button>' +
      '</div>' +
      '<div class="row">' +
        '<div>' +
          '<div class="row-label">界面中文汉化 <span class="kbd">Alt+Shift+L</span></div>' +
          '<div class="row-sub">' + (state.langZh ? '已开启 · 代码区防误翻（已汉化 ' + translatedCount + ' 处）' : '已暂停 · 显示原生英文界面') + '</div>' +
        '</div>' +
        '<button type="button" class="switch' + (state.langZh ? ' on' : '') + '" data-action="toggle-lang" aria-label="切换中文界面"></button>' +
      '</div>' +
      '<div class="row">' +
        '<div>' +
          '<div class="row-label">HTML 点击直接渲染预览</div>' +
          '<div class="row-sub">' + bridgeStatus + '</div>' +
        '</div>' +
        '<button type="button" class="switch' + (state.htmlPreview ? ' on' : '') + '" data-action="toggle-html" aria-label="切换 HTML 内置渲染"></button>' +
      '</div>' +
      '<div class="row">' +
        '<div>' +
          '<div class="row-label">自动热更新</div>' +
          '<div class="row-sub">' + updateSub + '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
          '<button type="button" class="mini-act-btn" data-action="check-update"' + (updateState.busy ? ' disabled' : '') + '>' + updateBtnLabel + '</button>' +
          '<button type="button" class="switch' + (state.autoUpdate ? ' on' : '') + '" data-action="toggle-auto-update" aria-label="切换自动热更新"></button>' +
        '</div>' +
      '</div>' +
      '<div class="row"><span class="row-label">中文字体</span><div class="seg">' + fontBtns + '</div></div>' +
      '<div class="row"><span class="row-label">圆角质感</span><div class="seg">' + radiusBtns + '</div></div>' +
      '<div class="row"><span class="row-label">字号缩放</span><div class="seg">' + scaleBtns + '</div></div>' +
      '<div class="footer">' +
        '<button type="button" class="util-btn" data-action="cycle-corner">停靠：' + cornerLabels[state.dockCorner] + '</button>' +
        '<button type="button" class="util-btn" data-action="inspect-vars">复制页面 CSS 变量</button>' +
      '</div>' +
      '<div class="row-sub" style="line-height:1.45;">提示：划选英文段落可一键双语对照翻译；右上角系统按钮在「系统设置 → 外观设置」同步选深/浅色即可融合。</div>';
  }

  function runSuiteUpdateAction(opts = {}) {
    if (updateState.busy) return;
    if (!hasNativeBridge()) {
      showToast('本地守护桥接未连接，请通过守护进程启动后检查更新');
      return;
    }
    const doApply = Boolean(opts.forceApply || updateState.hasUpdate);
    updateState = Object.assign({}, updateState, { busy: true, error: '' });
    renderDock();
    showToast(doApply ? ('正在下载并验签热更新 v' + (updateState.latestVersion || '') + '...') : '正在连接 GitHub Releases 检查套件更新...');
    callNativeBridge(doApply ? 'apply-update' : 'check-update', {}).then((res) => {
      if (!res || !res.ok) {
        updateState = { busy: false, checked: true, hasUpdate: false, latestVersion: '', error: (res && res.error) || '检查失败' };
        renderDock();
        showToast('更新检查失败：' + updateState.error);
        return;
      }
      if (doApply) {
        updateState = { busy: false, checked: true, hasUpdate: false, latestVersion: res.toVersion || '', error: '' };
        renderDock();
        showToast(res.updated ? ('已热更新至 v' + res.toVersion + '，正在无感刷新窗口...') : (res.message || '已是最新版本'));
      } else {
        updateState = {
          busy: false,
          checked: true,
          hasUpdate: Boolean(res.hasUpdate),
          latestVersion: res.latestVersion || res.currentVersion || '',
          error: '',
        };
        if (res.hasUpdate && opts.openPanelOnUpdate) {
          vialCardOpen = false;
          effortCardOpen = false;
          panelOpen = true;
        }
        renderDock();
        showToast(res.hasUpdate ? ('发现套件新版本 v' + res.latestVersion + '，点击即可免重启热更新') : ('美化汉化套件已是最新版本 v' + (res.currentVersion || '3.6.4')));
      }
    });
  }

  function injectTitleMenuUpdateOption() {
    const bar = document.querySelector('[data-testid="title-menu-bar"]');
    if (!bar) return;
    const pop = bar.querySelector('.border-menu-border');
    if (!pop || pop.querySelector('[data-agy-injected="title-menu-suite-update"]')) return;
    const txt = (pop.innerText || '').trim();
    // 仅挂载在左上角「Antigravity」应用主菜单（包含版本/检查更新），避免干扰工作区/视图/窗口菜单
    if (!/(版本|Version|检查更新|Check for Updates)/i.test(txt)) return;

    isUpdatingInjected = true;
    try {
      const wrap = document.createElement('div');
      wrap.setAttribute('data-agy-injected', 'title-menu-suite-update');
      wrap.setAttribute('data-agy-no-i18n', '1');
      wrap.style.cssText = 'margin-top:4px;padding-top:4px;border-top:1px solid var(--border, rgba(128,128,128,0.22));';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-testid', 'title-menu-bar-option');
      btn.className = 'w-full px-3 py-1.5 text-left transition-colors flex justify-between items-center duration-100 select-none outline-none cursor-pointer hover:bg-secondary';
      const labelTxt = updateState.hasUpdate ? ('热更新美化套件 v' + updateState.latestVersion) : '检查美化套件更新';
      btn.innerHTML =
        '<span>' + labelTxt + '</span>' +
        '<span style="font-size:11px;opacity:0.65;margin-left:14px;font-family:ui-monospace,Consolas,monospace;">v3.6.4</span>';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const firstTrigger = bar.querySelector('button');
        if (firstTrigger) firstTrigger.click();
        runSuiteUpdateAction({ openPanelOnUpdate: true });
      });
      wrap.appendChild(btn);
      pop.appendChild(wrap);
    } finally {
      isUpdatingInjected = false;
    }
  }

  function syncAndRender(toastMsg) {
    saveState(state);
    applyTheme();
    applyI18n();
    enhanceLongCodeBlocks();
    computeTelemetry();
    renderDock();
    if (toastMsg) showToast(toastMsg);
  }

  triggerBtn.addEventListener('click', () => {
    vialCardOpen = false;
    effortCardOpen = false;
    panelOpen = !panelOpen;
    renderDock();
  });

  vialBtn.addEventListener('click', () => {
    panelOpen = false;
    effortCardOpen = false;
    computeTelemetry();
    vialCardOpen = !vialCardOpen;
    if (vialCardOpen) refreshRemoteTelemetry();
    renderDock();
  });

  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const themeId = btn.getAttribute('data-theme-id');
    const opticalId = btn.getAttribute('data-optical-id');
    const fontId = btn.getAttribute('data-font-id');
    const radiusId = btn.getAttribute('data-radius-id');
    const scaleId = btn.getAttribute('data-scale-id');
    const action = btn.getAttribute('data-action');

    if (themeId) {
      state.theme = themeId;
      if (PAYLOAD.themes[themeId]) {
        if (PAYLOAD.themes[themeId].mode === 'dark') state.darkPair = themeId;
        else state.lightPair = themeId;
      }
      const label = themeId === 'native' ? '官方原生默认' : PAYLOAD.themes[themeId].name;
      syncAndRender('已切换 · ' + label);
    } else if (opticalId) {
      state.optical = opticalId;
      const optObj = PAYLOAD.opticalLevels.find((o) => o.id === opticalId);
      syncAndRender('光学动效 · ' + (optObj ? optObj.label : opticalId));
    } else if (fontId) {
      state.font = fontId;
      syncAndRender('字体 · ' + PAYLOAD.fonts[fontId].label);
    } else if (radiusId) {
      state.radius = radiusId;
      syncAndRender('圆角 · ' + PAYLOAD.radii[radiusId].label);
    } else if (scaleId) {
      state.scale = scaleId;
      syncAndRender('缩放 · ' + scaleId + '%');
    } else if (action === 'toggle-lang') {
      state.langZh = !state.langZh;
      syncAndRender(state.langZh ? '已开启中文界面' : '已还原英文界面');
    } else if (action === 'toggle-html') {
      state.htmlPreview = !state.htmlPreview;
      syncAndRender(state.htmlPreview ? '已开启 HTML 内置实时渲染' : '已关闭 HTML 自动渲染');
    } else if (action === 'toggle-vial') {
      state.showVial = !state.showVial;
      if (!state.showVial) vialCardOpen = false;
      syncAndRender(state.showVial ? '已显示上下文液位试管' : '已隐藏上下文液位试管');
    } else if (action === 'toggle-fold') {
      state.codeFold = !state.codeFold;
      syncAndRender(state.codeFold ? '已开启长代码块一键折叠' : '已关闭代码块折叠');
    } else if (action === 'toggle-auto') {
      state.autoFollowSystem = !state.autoFollowSystem;
      if (state.autoFollowSystem && darkMql) {
        state.theme = darkMql.matches ? state.darkPair : state.lightPair;
      }
      syncAndRender(state.autoFollowSystem ? '已开启自动昼夜配对' : '已关闭自动昼夜配对');
    } else if (action === 'toggle-auto-update') {
      state.autoUpdate = !state.autoUpdate;
      saveState(state);
      renderDock();
      if (hasNativeBridge()) {
        callNativeBridge('set-auto-update', { enabled: state.autoUpdate });
      }
      showToast(state.autoUpdate ? '已开启 GitHub 自动热更新' : '已关闭后台自动热更新');
    } else if (action === 'check-update') {
      runSuiteUpdateAction({ openPanelOnUpdate: false });
    } else if (action === 'cycle-corner') {
      const order = ['bottom-right', 'top-right', 'bottom-left'];
      state.dockCorner = order[(order.indexOf(state.dockCorner) + 1) % order.length];
      saveState(state);
      renderDock();
    } else if (action === 'inspect-vars') {
      const info = inspectCssVars();
      navigator.clipboard?.writeText(JSON.stringify(info, null, 2)).then(
        () => showToast('已复制 ' + info.count + ' 个 CSS 变量'),
        () => showToast('共检测到 ' + info.count + ' 个 CSS 变量')
      );
    } else if (action === 'close') {
      panelOpen = false;
      renderDock();
    }
  });

  function onDocPointerDown(e) {
    if (effortDragging || effortSwitching || Date.now() < effortJustDraggedUntil) return;
    const path = e.composedPath ? e.composedPath() : [];
    if (!path.includes(ctxMenu)) hideCtxMenu();
    if (!path.includes(selTransPill)) hideSelectionTranslate();
    if (!path.includes(transPopover) && !path.includes(selTransPill)) hideTransPopover();
    const clickedInline = e.target && e.target.closest && e.target.closest('[data-agy-injected]');
    if ((panelOpen || vialCardOpen || effortCardOpen) && !path.includes(host) && !clickedInline) {
      panelOpen = false;
      vialCardOpen = false;
      effortCardOpen = false;
      renderDock();
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      if (effortInternalEscape || (effortSwitching && !e.isTrusted)) return;
      hideCtxMenu();
      hideSelectionTranslate();
      hideTransPopover();
      if (previewBackdrop.classList.contains('open')) {
        closeHtmlPreview();
        return;
      }
      if (panelOpen || vialCardOpen || effortCardOpen) {
        panelOpen = false;
        vialCardOpen = false;
        effortCardOpen = false;
        renderDock();
        return;
      }
    }
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target;
    const inEditor = target && target.closest && target.closest('.monaco-editor, .xterm');

    if (e.shiftKey && e.code === 'KeyT') {
      e.preventDefault();
      vialCardOpen = false;
      effortCardOpen = false;
      panelOpen = !panelOpen;
      renderDock();
      return;
    }
    if (e.shiftKey && e.code === 'KeyQ') {
      e.preventDefault();
      panelOpen = false;
      effortCardOpen = false;
      vialCardOpen = !vialCardOpen;
      if (vialCardOpen) refreshRemoteTelemetry();
      renderDock();
      return;
    }
    if (e.shiftKey && e.code === 'KeyE') {
      e.preventDefault();
      toggleEffortCard();
      return;
    }
    if (e.shiftKey && e.code === 'KeyL') {
      e.preventDefault();
      state.langZh = !state.langZh;
      syncAndRender(state.langZh ? '已开启中文界面' : '已还原英文界面');
      return;
    }
    if (e.shiftKey && e.code === 'KeyO') {
      e.preventDefault();
      const order = ['immersive', 'soft', 'off'];
      state.optical = order[(order.indexOf(state.optical) + 1) % order.length];
      const optObj = PAYLOAD.opticalLevels.find((o) => o.id === state.optical);
      syncAndRender('光学动效 · ' + (optObj ? optObj.label : state.optical));
      return;
    }
    if (!e.shiftKey && !inEditor) {
      const map = {
        Digit1: 'midnight',
        Digit2: 'warm-paper',
        Digit3: 'warm-obsidian',
        Digit4: 'frosted-ceramic',
        Digit5: 'storm-glass',
        Digit6: 'crimson-ink',
        Digit0: 'native',
      };
      const nextTheme = map[e.code];
      if (nextTheme) {
        e.preventDefault();
        state.theme = nextTheme;
        const label = nextTheme === 'native' ? '官方原生默认' : PAYLOAD.themes[nextTheme].name;
        syncAndRender('已切换 · ' + label);
      }
    }
  }

  function onStorage(e) {
    if (e.key !== STORAGE_KEY) return;
    state = loadState();
    applyTheme();
    applyI18n();
    enhanceLongCodeBlocks();
    computeTelemetry();
    renderDock();
  }

  let telemetryPollTimer = null;

  function mount() {
    document.querySelectorAll('#' + HOST_ID).forEach((el) => {
      if (el !== host) el.remove();
    });
    if (!host.isConnected) {
      (document.body || document.documentElement).appendChild(host);
    }
    applyTheme();
    applyI18n();
    enhanceLongCodeBlocks();
    computeTelemetry();
    renderDock();
    refreshRemoteTelemetry();
    telemetryPollTimer = setInterval(() => {
      if (document.visibilityState === 'visible' && state.showVial) {
        refreshRemoteTelemetry();
      }
    }, 4500);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    document.addEventListener('pointerdown', onDocPointerDown, true);
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('contextmenu', onContextMenu, true);
    document.addEventListener('click', onClickCapture, true);
    document.addEventListener('mouseup', onMouseUpTranslate, true);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pointermove', onEffortTrackPointerMove);
    window.addEventListener('pointerup', onEffortTrackPointerUp);
    window.addEventListener('pointercancel', onEffortTrackPointerUp);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('storage', onStorage);
    if (darkMql && darkMql.addEventListener) {
      darkMql.addEventListener('change', onSystemSchemeChange);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }

  window.__AGY_THEME_SUITE__ = {
    version: '3.6.4',
    getState() {
      return Object.assign({}, state, {
        panelOpen,
        vialCardOpen,
        effortCardOpen,
        translatedCount,
        telemetry,
        effort: readNativeModelEffort(),
        silkWebGLActive: Boolean(silkEngine && silkEngine.ok),
        bridgeReady: hasNativeBridge(),
        tokenFormat: ORIG_META.tokenFormat,
      });
    },
    refreshTelemetry: refreshRemoteTelemetry,
    switchEffort: switchNativeEffort,
    toggleVialCard(force) {
      panelOpen = false;
      effortCardOpen = false;
      vialCardOpen = typeof force === 'boolean' ? force : !vialCardOpen;
      if (vialCardOpen) refreshRemoteTelemetry();
      renderDock();
      return vialCardOpen;
    },
    toggleEffortCard(force) {
      panelOpen = false;
      vialCardOpen = false;
      effortCardOpen = typeof force === 'boolean' ? force : !effortCardOpen;
      if (effortCardOpen) positionEffortCard();
      renderEffortCard();
      renderDock();
      return effortCardOpen;
    },
    setTheme(id) {
      if (id !== 'native' && !PAYLOAD.themes[id]) throw new Error('未知主题: ' + id);
      state.theme = id;
      const label = id === 'native' ? '官方原生默认' : PAYLOAD.themes[id].name;
      syncAndRender('已切换 · ' + label);
      return this.getState();
    },
    setOptical(level) {
      if (!['off', 'soft', 'immersive'].includes(level)) throw new Error('未知光学档位: ' + level);
      state.optical = level;
      syncAndRender('光学动效 · ' + level);
      return this.getState();
    },
    setLangZh(enabled) {
      state.langZh = Boolean(enabled);
      syncAndRender(state.langZh ? '已开启中文界面' : '已还原英文界面');
      return this.getState();
    },
    setHtmlPreview(enabled) {
      state.htmlPreview = Boolean(enabled);
      syncAndRender(state.htmlPreview ? '已开启 HTML 内置实时渲染' : '已关闭 HTML 自动渲染');
      return this.getState();
    },
    openHtmlPreview,
    setFont(fontId) {
      if (!PAYLOAD.fonts[fontId]) throw new Error('未知字体预设: ' + fontId);
      state.font = fontId;
      syncAndRender('字体 · ' + PAYLOAD.fonts[fontId].label);
      return this.getState();
    },
    setRadius(radiusId) {
      if (!PAYLOAD.radii[radiusId]) throw new Error('未知圆角预设: ' + radiusId);
      state.radius = radiusId;
      syncAndRender('圆角 · ' + PAYLOAD.radii[radiusId].label);
      return this.getState();
    },
    setScale(scaleVal) {
      const s = String(scaleVal);
      if (!PAYLOAD.scales.includes(s)) throw new Error('未知缩放值: ' + s);
      state.scale = s;
      syncAndRender('缩放 · ' + s + '%');
      return this.getState();
    },
    togglePanel(force) {
      panelOpen = typeof force === 'boolean' ? force : !panelOpen;
      renderDock();
      return panelOpen;
    },
    inspectCssVars,
    destroy(opts = {}) {
      observer.disconnect();
      if (mutationTimer) clearTimeout(mutationTimer);
      if (telemetryPollTimer) clearInterval(telemetryPollTimer);
      if (glowIdleTimer) clearTimeout(glowIdleTimer);
      if (glowRaf) cancelAnimationFrame(glowRaf);
      document.removeEventListener('pointerdown', onDocPointerDown, true);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('contextmenu', onContextMenu, true);
      document.removeEventListener('click', onClickCapture, true);
      document.removeEventListener('mouseup', onMouseUpTranslate, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onEffortTrackPointerMove);
      window.removeEventListener('pointerup', onEffortTrackPointerUp);
      window.removeEventListener('pointercancel', onEffortTrackPointerUp);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('storage', onStorage);
      if (darkMql && darkMql.removeEventListener) {
        darkMql.removeEventListener('change', onSystemSchemeChange);
      }
      cleanupComposerInlineWidgets();
      cleanupCodeFolds();
      document.documentElement.classList.remove('agy-silent-menu-pick');
      if (silkEngine) {
        try { silkEngine.destroy(); } catch (_) {}
        silkEngine = null;
      }
      restoreAllI18n();
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl) styleEl.remove();
      const html = document.documentElement;
      html.removeAttribute(ATTR_THEME);
      html.classList.toggle('dark', ORIG_META.hadDark);
      html.classList.toggle('light', ORIG_META.hadLight);
      host.remove();
      document.querySelectorAll('#' + HOST_ID).forEach((el) => el.remove());
      if (!opts.preserveState) {
        delete window.__AGY_THEME_SUITE__;
      }
      return { restored: true };
    },
  };

  return {
    ok: true,
    version: '3.6.4',
    theme: state.theme,
    optical: state.optical,
    silkWebGLActive: Boolean(silkEngine && silkEngine.ok),
    langZh: state.langZh,
    bridgeReady: hasNativeBridge(),
    tokenFormat: ORIG_META.tokenFormat,
  };
})();