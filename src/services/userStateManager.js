// userStateManager.js
// Simple in-memory storage for user conversation states
const userStates = {};

function getUserState(phoneNumber) {
    return userStates[phoneNumber] || { step: 'initial' };
}

function setUserState(phoneNumber, state) {
    userStates[phoneNumber] = state;
}

function clearUserState(phoneNumber) {
    delete userStates[phoneNumber];
}

module.exports = {
    getUserState,
    setUserState,
    clearUserState
};
