export type DefaultResponseType = {
    error: boolean,
    response: {error: boolean, message: string, validation?: Array<{key: string, message: string}>},
    redirect?: string
}