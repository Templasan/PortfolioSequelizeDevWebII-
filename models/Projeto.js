const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Projeto = sequelize.define("Projeto", {
    titulo: {
        type: DataTypes.STRING,
        allowNull: false
    },
    descricao: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    link: {
        type: DataTypes.STRING,
        defaultValue: "#"
    },
    tecnologias: {
        type: DataTypes.STRING,
        get() {
            return this.getDataValue("tecnologias")?.split(",") || [];
        },
        set(val) {
            this.setDataValue("tecnologias", val.join(","));
        }
    },
    concluido: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
});

module.exports = Projeto;