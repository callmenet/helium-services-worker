import type { Env } from '../env';

const strictGet = (env: Env, name: 'UBO_PROXY_BASE_URL') => {
    const val = env[name];
    if (typeof val !== 'string' || !val) {
        throw new Error(`env ${name} is missing`);
    }

    return val;
};

const getBool = (val: string | undefined) => {
    return ['true', 'yes', 'on', 't', 'y', '1'].includes(
        (val || '').toLowerCase(),
    );
};

const getUrl = (val: string | undefined) => {
    if (val) {
        return new URL(val).toString();
    }
};

export const resolveUboEnv = (env: Env) => {
    const useHeliumAssets = !getBool(env.UBO_USE_ORIGINAL_UBLOCK_ASSETS);
    const customAssetsUrl = getUrl(env.UBO_ASSETS_JSON_URL);
    const customAssetsChecksum = env.UBO_ASSETS_JSON_SHA256;

    if (!useHeliumAssets && customAssetsChecksum) {
        throw 'USE_ORIGINAL_UBLOCK_ASSETS and UBO_ASSETS_JSON_* '
            + 'cannot be set at the same time';
    }

    if (!!customAssetsUrl !== !!customAssetsChecksum) {
        throw 'one of UBO_ASSETS_JSON_{URL,SHA256} is defined, but other'
            + 'is missing';
    }

    const VERSION_HELIUM = '1.78.2';
    const VERSION_VANILLA = '1.78.2';

    const CSUM_HELIUM =
        'd216735cd20f71299db5173f7ffc36b20f834e76dc70eaccb40fc4ec8c4e0e03';
    const CSUM_VANILLA =
        '47dd52747e9da4a2a50d607b21891e934a968162867bab8b41e17006c37397cc';

    const VERSION = useHeliumAssets ? VERSION_HELIUM : VERSION_VANILLA;
    const REPO = useHeliumAssets ? 'imputnet/uBlock' : 'gorhill/uBlock';

    return {
        baseURL: strictGet(env, 'UBO_PROXY_BASE_URL'),
        fileChecksum: customAssetsChecksum
            || (useHeliumAssets ? CSUM_HELIUM : CSUM_VANILLA),
        assetsUrl: customAssetsUrl
            || (`https://raw.githubusercontent.com/${REPO}/refs/tags/`
                + `${VERSION}/assets/assets.json`),
    };
};
