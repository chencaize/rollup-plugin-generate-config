import fs from "fs";
import path from "path";

function processObject(obj: {}, replaceMap: {}, activeList: Record<string, string[]>) {
    const replaceMapObj = new Map<string, string>(Object.entries(replaceMap));

    let replacedObjStr = JSON.stringify(obj);
    for (const [mapKey, mapValue] of replaceMapObj) {
        const placeholder = `{{${mapKey}}}`;
        replacedObjStr = replacedObjStr.replace(new RegExp(placeholder, 'g'), mapValue);
    }

    const result = JSON.parse(replacedObjStr);

    for (const [key, activeKeys] of Object.entries(activeList)) {
        if (result.hasOwnProperty(key) &&
            typeof result[key] === 'object' &&
            !Array.isArray(result[key])) {

            const newArray = [];
            for (const activeKey of activeKeys) {
                if (result[key][activeKey] && Array.isArray(result[key][activeKey])) {
                    newArray.push(...result[key][activeKey]);
                }
            }
            result[key] = newArray;
        }
    }

    return result;
}

export default function generateConfig(options: { enabled?: boolean, outFile: string, origin?: object, replace?: object, active?: Record<string, string[]> }) {
    const { enabled = true, outFile, origin = {}, replace = {}, active = {} } = options;

    return {
        name: "rollup-plugin-generate-config",
        buildStart: (_: any) => {
            if (!enabled) {
                return;
            }

            if (!outFile) {
                console.error("outFile must not be null!");
                return;
            }

            const config = processObject(origin, replace, active);

            fs.mkdirSync(path.dirname(outFile), { recursive: true });

            fs.writeFileSync(outFile, JSON.stringify(config, null, 2), { encoding: "utf-8" });
        },
    }
}