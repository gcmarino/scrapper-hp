export interface ClasificationResponseDTO {
    Mensaje:        null;
    Errores:        any[];
    ConError:       boolean;
    Estado:         number;
    Dato:           Dato[];
    MensajeTecnico: null;
    VersionAndroid: string;
    VersionIOS:     string;
}

export interface Dato {
    IdRubro:     number;
    IdLocatario: number;
    IdSucursal:  number;
    Descripcion: string;
    Categorias:  Categoria[];
}

export interface Categoria {
    IdCategoria:     number;
    IdLocatario:     number;
    IdSucursal:      number;
    IdRubro:         number;
    Descripcion:     string;
    SubCategorias?:  Categoria[];
    UrlFoto:         string;
    IdSubcategoria?: number;
}
