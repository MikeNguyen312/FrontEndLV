// models/index.js
const fs = require('fs');
const path = require('path');
const sequelize = require('../config/database');
const { Sequelize, DataTypes } = require('sequelize');

const db = {};

const loadOrder = [
  'SanPham.js',          
  'BienThe.js',
  'Mau.js',
  'KichThuoc.js',
  'Anh.js',
  'KhachHang.js',
  'GioHang.js',
  'DonHang.js',
  'ChiTietDonHang.js',
  'BinhLuan.js',          
  'KhuyenMai.js'         
];

const allFiles = fs.readdirSync(__dirname).filter(file => {
  return (
    file.indexOf('.') !== 0 &&
    file !== path.basename(__filename) &&
    file.slice(-3) === '.js' &&
    !file.includes('.test.js')
  );
});

loadOrder.forEach(fileName => {
  if (allFiles.includes(fileName)) {
    const modelModule = require(path.join(__dirname, fileName));
    const model = modelModule(sequelize, DataTypes);
    db[model.name] = model;
    console.log(`✅ Load ưu tiên: ${model.name}`);
  }
});

allFiles.forEach(fileName => {
  if (!loadOrder.includes(fileName)) {
    const modelModule = require(path.join(__dirname, fileName));
    const model = modelModule(sequelize, DataTypes);
    db[model.name] = model;
    console.log(`✅ Load phụ: ${model.name}`);
  }
});

Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;