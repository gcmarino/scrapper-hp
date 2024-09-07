export interface CredentialsDTO {
    Mensaje:        null;
    Errores:        any[];
    ConError:       boolean;
    Estado:         number;
    Dato:           Dato;
    MensajeTecnico: null;
    VersionAndroid: string;
    VersionIOS:     string;
}

export interface Dato {
    Codigo: string;
    Token:  string;
}

export interface JWTHipermaxiDTO {
    access_token: string;
    token_type:   string;
    expires_in:   number;
}
