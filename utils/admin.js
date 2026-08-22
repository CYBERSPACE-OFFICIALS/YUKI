const { loadJSON, saveJSON } = require('./storage');
const { OWNER_ID } = require('../config/config');

let adminIDs = [];
let userIDs = new Set();

function loadAdmins() {
  const defaultAdmins = OWNER_ID ? [OWNER_ID.toString()] : [];
  adminIDs = loadJSON('admin.json', defaultAdmins);
  console.log('Loaded admin ids:', adminIDs);
  return adminIDs;
}

function saveAdmins() {
  saveJSON('admin.json', adminIDs);
}

function isAdmin(userId) {
  return adminIDs.includes(userId.toString());
}

function addAdmin(userId) {
  const idStr = userId.toString();
  if (!adminIDs.includes(idStr)) {
    adminIDs.push(idStr);
    saveAdmins();
    return true;
  }
  return false;
}

function removeAdmin(userId) {
  const idStr = userId.toString();
  const index = adminIDs.indexOf(idStr);
  if (index > -1) {
    adminIDs.splice(index, 1);
    saveAdmins();
    return true;
  }
  return false;
}

function loadUsers() {
  const users = loadJSON('users.json', []);
  userIDs = new Set(users);
  console.log(`Loaded ${userIDs.size} users`);
  return userIDs;
}

function saveUsers() {
  saveJSON('users.json', [...userIDs]);
}

function trackUser(userId) {
  const idStr = userId.toString();
  if (!userIDs.has(idStr)) {
    userIDs.add(idStr);
    saveUsers();
    console.log(`New user tracked: ${idStr}`);
  }
}

function getUserCount() {
  return userIDs.size;
}

module.exports = {
  loadAdmins,
  saveAdmins,
  isAdmin,
  addAdmin,
  removeAdmin,
  loadUsers,
  trackUser,
  getUserCount,
};
