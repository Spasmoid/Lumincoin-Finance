export type RoutesType = {
    route: string,
    title?: string,
    filePathTemplate?: string,
    useLayout?: false | string,
    load(): void,
    scripts?: string[]
}