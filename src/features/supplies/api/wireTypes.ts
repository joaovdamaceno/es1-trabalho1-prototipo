export interface FornecedorWireDto {
  idFornecedor: number;
  nome: string | null;
  cnpj: string | number | null;
}

export interface FornecedorCreateWireDto {
  nome: string;
  cnpj: string;
}

export interface IngredienteWireDto {
  idIngrediente: number;
  nome: string | null;
}

export interface UnidadeMedidaWireDto {
  id: number;
  nome: string | null;
}

export interface IngredienteFornecedorWireDto {
  id: number;
  ingrediente: IngredienteWireDto;
  fornecedor: FornecedorWireDto;
  nome: string | null;
  preco: number | null;
  quantidade: number | null;
  unidadeMedida: UnidadeMedidaWireDto;
}

export interface IngredienteFornecedorCreateWireDto {
  idFornecedor: number;
  idUnidadeMedida: number;
  idIngrediente: number;
  preco: number;
  quantidade: number;
  nome: string;
}
