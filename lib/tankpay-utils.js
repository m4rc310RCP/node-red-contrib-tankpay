const { cnpj, cpf } = require("cpf-cnpj-validator");
const jwt = require("jsonwebtoken");

/**
 * Remove tudo que não for número e valida CPF/CNPJ
 */
const sanitizeCpfCnpj = (value) => {
  if (!value) {
    throw new Error("O valor não pode ser vazio.");
  }

  const digits = value.replace(/\D/g, "");

  if (!isValidCpfCnpj(digits)) {
    throw new Error("O número do CPF ou CNPJ é inválido.");
  }

  return digits;
};

/**
 * Verifica se é CPF ou CNPJ válido
 */
const isValidCpfCnpj = (value) => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 11) return cpf.isValid(digits);
  return cnpj.isValid(digits);
};

/**
 * Gera token JWT (exemplo — ajuste ao seu caso)
 */
const calculateToken = (payload, secret, options) => {
  if (!secret) throw new Error("Secret JWT não informado.");
  return jwt.sign(payload, secret, options);
};

module.exports = {
  sanitizeCpfCnpj,
  isValidCpfCnpj,
  calculateToken
};