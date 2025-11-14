const sequelize = require('../config/database');
const Disciplina = require('./Disciplina');
const Projeto = require('./Projeto');

const initDB = async () => {
    await sequelize.sync(); // cria tabelas automaticamente
    console.log("Banco sincronizado");
};

module.exports = { Disciplina, Projeto, initDB };