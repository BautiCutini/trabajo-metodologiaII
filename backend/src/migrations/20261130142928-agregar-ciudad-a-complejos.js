'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('complejos', 'ciudad', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: 'Sin ciudad',
    });

    // Una vez completados los registros existentes,
    // se puede quitar el default si no se desea
    // para las nuevas inserciones.
    await queryInterface.changeColumn('complejos', 'ciudad', {
      type: Sequelize.STRING,
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('complejos', 'ciudad');
  },
};