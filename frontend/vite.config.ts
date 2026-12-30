import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defaultExclude, defineConfig } from "vitest/config"
import { slimContentManifestPlugin } from "./vite-plugins/slimContentManifest.ts"

const apiTarget = "http://localhost:5062"

// 只列出已確認不依賴瀏覽器的測試。新檔案與間接載入 React 的測試仍由 jsdom 執行。
const nodeTests = [
  "src/api/{adventureData,characterData,companionData,forgeData,inventoryData}.test.ts",
  "src/api/{lodgingData,missionData,parse,rebirthData,skillData,worldData}.test.ts",
  "src/game/{adventureScreen,adventureSettings,adventureTalk,backSteps}.test.ts",
  "src/game/{bagCard,bagPlaces,bagStats,bagTalk,bagText,batchSale}.test.ts",
  "src/game/{battleEvents,battleLog,battlePlayback,battleSprites,breathPoints,buffs}.test.ts",
  "src/game/{characterScreen,characterSkills,characterStage,characterTalk}.test.ts",
  "src/game/{companions,companionsPlaces,companionsTalk,creationDraft,creationTalk}.test.ts",
  "src/game/{damagePushes,departure,equipmentActivity,errorText}.test.ts",
  "src/game/{forge,forgeEquipment,forgePlaces,forgeRecipeRules,forgeRules}.test.ts",
  "src/game/{forgeScreen,forgeSynthesis,forgeTalk,format,honour,honourTalk}.test.ts",
  "src/game/{infoGuidePage,infoItemPage,infoJobPage,infoMonsterPage,infoPath}.test.ts",
  "src/game/{inn,innTalk,innThresholds,inventory,itemSources}.test.ts",
  "src/game/{jobBonus,jobIntroduction,jobPages,jobTexts,keptOfflineReport,levelUpPopup}.test.ts",
  "src/game/{missionAttention,missionPlaque,missionTalk,missions,names}.test.ts",
  "src/game/{offlineSummary,panelSlide,petFeeding,petList,pets,rebirth}.test.ts",
  "src/game/{shop,shopGoods,shopTalk,skillEffects,skillInformation,skillPage,skills}.test.ts",
  "src/game/{stageModel,statDetail,templeJobs,templeTalk,timeOfDay,titleScreen,town}.test.ts",
  "src/game/{world,worldMap}.test.ts",
  "src/motion/timings.test.ts",
]

export default defineConfig({
  plugins: [react(), tailwindcss(), slimContentManifestPlugin()],
  server: {
    host: true,
    proxy: {
      "/api": apiTarget,
      "/openapi": apiTarget,
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: { name: "node", environment: "node", include: nodeTests },
      },
      {
        extends: true,
        test: {
          name: "jsdom",
          environment: "jsdom",
          exclude: [...defaultExclude, ...nodeTests],
          setupFiles: ["src/test/setup.ts"],
        },
      },
    ],
    // Vitest 預設把 CSS 換成空字串；theme.test.ts 要讀 theme.css 原文
    css: { include: [/theme\.css/] },
    testTimeout: 15_000,
  },
})
