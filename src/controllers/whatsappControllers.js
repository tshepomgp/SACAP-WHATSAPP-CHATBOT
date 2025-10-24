const fs = require("fs");
const myConsole = new console.Console(fs.createWriteStream("./logs.txt"));
const whatsappService = require("../services/whatsappService");
const userStateManager = require("../services/userStateManager");
const authService = require("../services/authService");

const VerifyToken = (req, res) => {
    try{
        var accessToken = "whatsAppApi2512197812121984";
        var token = req.query["hub.verify_token"];
        var challenge = req.query["hub.challenge"];

        if(challenge != null && token != null && token == accessToken){
            res.send(challenge);
        }else{
            res.status(400).send();
        }
    }catch(e){
        res.status(400).send();
    }
}

const ReceivedMessage = (req, res) => {
    try{
        myConsole.log("=== WEBHOOK RECEIVED ===");
        
        var entry = (req.body["entry"])[0];
        var changes = (entry["changes"])[0];
        var value = changes["value"];
        
        var messageObject = value["messages"];
        
        if(typeof messageObject != "undefined" && messageObject.length > 0){
            var messages = messageObject[0];
            var number = messages["from"];
            var text = GetTextUser(messages);
            
            myConsole.log("From:", number);
            myConsole.log("Text:", text);
            
            if(number && text){
                ProcessUserMessage(number, text);
            }
        } 
        else if(value["statuses"]){
            myConsole.log("=== STATUS UPDATE ===");
        }

        res.send("EVENT_RECEIVED");
    }catch(e){
        myConsole.log("ERROR:", e);
        myConsole.log(e.stack);
        res.send("EVENT_RECEIVED");
    }
}

function ProcessUserMessage(number, text) {
    var userState = userStateManager.getUserState(number);
    var lowerText = text.toLowerCase().trim();
    
    myConsole.log("User State:", JSON.stringify(userState));
    
    // Handle "0" - Return to main menu (works from any state if logged in)
    if (text === '0' && userState.user) {
        ShowMainMenu(number, userState.user);
        userStateManager.setUserState(number, { 
            step: 'logged_in',
            user: userState.user
        });
        return;
    }
    
    // Initial greeting
    if (userState.step === 'initial' && 
        (lowerText === "hi" || lowerText === "hello" || lowerText === "sacap")) {
        
        var welcomeMessage = "👋 Welcome to SACAP MyMembership Chatbot!\n\n" +
                            "Please select an option:\n" +
                            "1️⃣ Login\n" +
                            "2️⃣ Register\n\n" +
                            "Reply with the number of your choice.";
        
        whatsappService.SendWhatsAppMessage(welcomeMessage, number);
        userStateManager.setUserState(number, { step: 'main_menu' });
    }
    // User selected Login
    else if (userState.step === 'main_menu' && text === '1') {
        var loginPrompt = "🔐 *Login to SACAP*\n\n" +
                         "Please enter your *username*:";
        
        whatsappService.SendWhatsAppMessage(loginPrompt, number);
        userStateManager.setUserState(number, { step: 'awaiting_username' });
    }
    // User selected Register
    else if (userState.step === 'main_menu' && text === '2') {
        var registerMessage = "📝 *Registration*\n\n" +
                             "Registration feature coming soon!\n\n" +
                             "Type *Hi* to return to main menu.";
        
        whatsappService.SendWhatsAppMessage(registerMessage, number);
        userStateManager.clearUserState(number);
    }
    // Collecting username
    else if (userState.step === 'awaiting_username') {
        var passwordPrompt = "Great! Now please enter your *password*:";
        
        whatsappService.SendWhatsAppMessage(passwordPrompt, number);
        userStateManager.setUserState(number, { 
            step: 'awaiting_password',
            username: text 
        });
    }
    // Collecting password and authenticating
    else if (userState.step === 'awaiting_password') {
        var username = userState.username;
        var password = text;
        
        var authResult = authService.validateUser(username, password);
        
        if (authResult.success) {
            ShowMainMenu(number, authResult.user);
            userStateManager.setUserState(number, { 
                step: 'logged_in',
                user: authResult.user
            });
        } else {
            var errorMessage = "❌ *Login Failed*\n\n" +
                              "Invalid username or password.\n\n" +
                              "Please try again:\n" +
                              "Type *1* to login\n" +
                              "Type *Hi* to return to main menu";
            
            whatsappService.SendWhatsAppMessage(errorMessage, number);
            userStateManager.clearUserState(number);
        }
    }
    // User is logged in - Main Menu Selection
    else if (userState.step === 'logged_in') {
        if (text === '1') {
        // Application Services Submenu
        var appMenu = "📄 *Application Services*\n\n" +
                     "1️⃣ Professional Upgrade\n" +
                     "2️⃣ Confirmation of Registration\n" +
                     "3️⃣ Letter in Support of Visa/Work Permit\n" +
                     "4️⃣ Apply for RPL\n" +
                     "0️⃣ Back to Main Menu\n\n" +
                     "Reply with your choice.";
        
        whatsappService.SendWhatsAppMessage(appMenu, number);
        userStateManager.setUserState(number, { 
            step: 'application_menu',
            user: userState.user
        });
    } 
    else if (text === '2') {
        var examMessage = "📝 *Exam Service*\n\n" +
                         "Exam features coming soon!\n\n" +
                         "Type *0* to return to main menu.";
        whatsappService.SendWhatsAppMessage(examMessage, number);
    } 
    else if (text === '3') {
        var mtrMessage = "📊 *MTR Service*\n\n" +
                        "MTR features coming soon!\n\n" +
                        "Type *0* to return to main menu.";
        whatsappService.SendWhatsAppMessage(mtrMessage, number);
    }
    else if (text === '4') {
        // Certificate Download
        var certMessage = "📜 *Certificate Download*\n\n" +
                         "Preparing your certificate...\n\n" +
                         "Please wait...";
        whatsappService.SendWhatsAppMessage(certMessage, number);
        
        setTimeout(() => {
            whatsappService.SendWhatsAppDocument(
                number, 
                userState.user.name + "_Certificate.pdf",
                "Here is your SACAP certificate!"
            );
        }, 2000);
    }
    else if (text === '5') {
        var cpdMessage = "🎓 *CPD (Continuing Professional Development)*\n\n" +
                        "CPD features coming soon!\n\n" +
                        "Type *0* to return to main menu.";
        whatsappService.SendWhatsAppMessage(cpdMessage, number);
    }
    else if (text === '6') {
        // LOGOUT
        var logoutMessage = "👋 *Logged Out Successfully*\n\n" +
                           "Thank you for using SACAP MyMembership Chatbot!\n\n" +
                           "Type *Hi* to login again.";
        
        whatsappService.SendWhatsAppMessage(logoutMessage, number);
        userStateManager.clearUserState(number);
    }
    else {
        var invalidMessage = "Invalid option. Please select 1-6.\n\n" +
                            "Type *0* for main menu.";
        whatsappService.SendWhatsAppMessage(invalidMessage, number);
    }
    }
    // Application Services Submenu
    else if (userState.step === 'application_menu') {
        if (text === '1') {
            var upgradeMessage = "⬆️ *Professional Upgrade*\n\n" +
                                "Professional Upgrade features coming soon!\n\n" +
                                "Type *0* to return to main menu.";
            whatsappService.SendWhatsAppMessage(upgradeMessage, number);
        }
        else if (text === '2') {
            var confirmMessage = "✅ *Confirmation of Registration*\n\n" +
                                "Coming soon!\n\n" +
                                "Type *0* to return to main menu.";
            whatsappService.SendWhatsAppMessage(confirmMessage, number);
        }
        else if (text === '3') {
            var visaMessage = "🛂 *Letter in Support of Visa/Work Permit*\n\n" +
                             "Coming soon!\n\n" +
                             "Type *0* to return to main menu.";
            whatsappService.SendWhatsAppMessage(visaMessage, number);
        }
        else if (text === '4') {
            var rplMessage = "📋 *Apply for RPL*\n\n" +
                            "RPL application features coming soon!\n\n" +
                            "Type *0* to return to main menu.";
            whatsappService.SendWhatsAppMessage(rplMessage, number);
        }
        else if (text === '0') {
            ShowMainMenu(number, userState.user);
            userStateManager.setUserState(number, { 
                step: 'logged_in',
                user: userState.user
            });
        }
        else {
            var invalidMessage = "Invalid option. Please select 1, 2, 3, 4, or 0.";
            whatsappService.SendWhatsAppMessage(invalidMessage, number);
        }
    }
    // Default fallback
    else {
        var fallbackMessage = "I didn't understand that.\n\nType *Hi* to start.";
        whatsappService.SendWhatsAppMessage(fallbackMessage, number);
        userStateManager.clearUserState(number);
    }
}

function ShowMainMenu(number, user) {
    var mainMenu = "🏠 *SACAP Main Menu*\n\n" +
                  "Hello *" + user.name + "*!\n" +
                  "Membership No: *" + user.membershipNo + "*\n\n" +
                  "Please select a service:\n" +
                  "1️⃣ Application\n" +
                  "2️⃣ Exam\n" +
                  "3️⃣ MTR\n" +
                  "4️⃣ Certificate Download\n" +
                  "5️⃣ CPD\n" +
                  "6️⃣ Logout\n\n" +
                  "Reply with the number of your choice.\n" +
                  "Type *0* for main menu";
    
    whatsappService.SendWhatsAppMessage(mainMenu, number);
}

function GetTextUser(messages){
    var text = "";
    var typeMessage = messages["type"];
    
    if(typeMessage == "text"){
        text = (messages["text"])["body"];
    } 
    else if(typeMessage == "interactive"){
        var interactiveObject = messages["interactive"];
        var typeInteractive = interactiveObject["type"];
           
        if(typeInteractive == "button_reply"){
            text = (interactiveObject["button_reply"])["title"];
        }
        else if (typeInteractive == "list_reply"){
            text = (interactiveObject["list_reply"])["title"];
        }
    }
    
    return text;
}

module.exports = {
    VerifyToken,
    ReceivedMessage
}