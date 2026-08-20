export interface FornecedorWireDto {
  idFornecedor: number;
  nome: string | null;
  cnpj: string | number | null;
}

export interface FornecedorCreateWireDto {
  nome: string;
  cnpj: string;
}

export interface TelefoneFornecedorWireDto {
  telefone: string | null;
  fornecedor: FornecedorWireDto;
}

export interface TelefoneFornecedorCreateWireDto {
  telefone: string;
  idFornecedor: number;
}

export interface UnidadeMedidaWireDto {
  id: number;
  nome: string | null;
  sigla: string | null;
}

export interface UnidadeMedidaCreateWireDto {
  nome: string;
  sigla: string;
}

export interface TipoIngredienteWireDto {
  idTipoIngrediente: number;
  nome: string | null;
  quantidadeEstoque: number | null;
  unidadeMedida: UnidadeMedidaWireDto;
}

export interface TipoIngredienteCreateWireDto {
  nome: string;
  quantidadeEstoque: number;
  idUnidadeMedida: number;
}

export interface IngredienteWireDto {
  id: number;
  nome: string | null;
  precoReferencia: number;
  fornecedor: FornecedorWireDto;
  tipoIngrediente: TipoIngredienteWireDto;
}

export interface IngredienteCreateWireDto {
  idFornecedor: number;
  idTipoIngrediente: number;
  nome: string;
  precoReferencia: number;
}