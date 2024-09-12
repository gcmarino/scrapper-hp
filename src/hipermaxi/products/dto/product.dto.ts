export interface HipermaxiCategoryResponseDTO {
    Mensaje:        null;
    Errores:        any[];
    ConError:       boolean;
    Estado:         number;
    Dato:           HipermaxiProductData[];
    MensajeTecnico: null;
    VersionAndroid: string;
    VersionIOS:     string;
}

export interface HipermaxiProductData {
    IdProducto:       string;
    Descripcion:      string;
    PrecioVenta:      number;
    UnidadMedida:     UnidadMedida;
    Stock:            number;
    QtyMin:           number;
    Moneda:           Moneda;
    Fraccionado:      boolean;
    PesoDefinido:     boolean;
    IdPeso:           number;
    PesoAproxMax:     number;
    PesoAproxMin:     number;
    ConOferta:        boolean;
    PrecioOferta:     number;
    PrecioOriginal:   number;
    Pesos:            null;
    HasArchivo:       string;
    Contenedor:       string;
    PrioridadVisual:  number;
    Url:              string;
    UrlFoto:          string;
    EnPedido:         boolean;
    QtyPedida:        number;
    EnListadoCliente: boolean;
    IdListadosCompra: null;
}

export enum Moneda {
    Bs = "Bs",
}

export enum UnidadMedida {
    Pce = "PCE",
}
