import {UserDataType} from "./user-data.type";

export type LoginResponseType = {
    error: boolean,
    response: {
        tokens: {
            accessToken: string,
            refreshToken: string
        },
        user: UserDataType
    }
}