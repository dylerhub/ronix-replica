(function(){
  "use strict";
  document.addEventListener("DOMContentLoaded", function(){
    const unlockForm = document.getElementById("admin-unlock-form");
    const unlockMessage = document.getElementById("admin-unlock-message");
    const announcementForm = document.getElementById("admin-announcement-form");
    const announcementInput = document.getElementById("admin-announcement");
    const announcementPreview = document.getElementById("admin-announcement-preview");
    const catalogForm = document.getElementById("admin-catalog-form");
    const catalogFeedback = document.getElementById("admin-catalog-feedback");
    const catalogPreview = document.getElementById("admin-catalog-preview");
    const userList = document.getElementById("admin-user-list");
    if (!userList) return;

    const stateKey = "ronixScreenshotAdminDemoV1";
    const initial = {verified:false,starred:false,banned:false,nox:0,announcement:"",items:[]};
    let state = initial;
    try {
      const stored = localStorage.getItem(stateKey);
      if (stored) state = Object.assign({}, initial, JSON.parse(stored));
    } catch (error) {
      state = Object.assign({}, initial);
    }
    function save(){
      try { localStorage.setItem(stateKey, JSON.stringify(state)); }
      catch(error) { window.alert("This browser could not save the demo changes."); }
    }
    function el(tag, className, content){
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (content !== undefined) node.textContent = content;
      return node;
    }
    function action(label, className, run){
      const button = el("button", className, label);
      button.type = "button";
      button.addEventListener("click", run);
      return button;
    }
    function renderUser(){
      userList.replaceChildren();
      const card = el("article","admin-user-card");
      const top = el("div","admin-user-top");
      top.appendChild(el("div","admin-user-name","Dyler"));
      const upperActions = el("div","admin-user-top-actions");
      upperActions.appendChild(action(state.verified ? "Verified" : "Verify","admin-outline-button",function(){
        state.verified = !state.verified; save(); renderUser();
      }));
      upperActions.appendChild(action(state.starred ? "Star Given" : "Give Star","admin-outline-button",function(){
        state.starred = !state.starred; save(); renderUser();
      }));
      top.appendChild(upperActions);
      card.appendChild(top);
      card.appendChild(el("div","admin-user-divider"));
      const lowerActions = el("div","admin-user-bottom-actions");
      lowerActions.appendChild(action(state.banned ? "Unban" : "Ban","admin-ban-button",function(){
        state.banned = !state.banned; save(); renderUser();
      }));
      lowerActions.appendChild(action((state.nox >= 100 ? "+100 Nox (added)" : "+100 Nox"),"admin-outline-button",function(){
        state.nox += 100; save(); renderUser();
      }));
      card.appendChild(lowerActions);
      const feedback = [];
      if (state.verified) feedback.push("Verified");
      if (state.starred) feedback.push("Star given");
      if (state.banned) feedback.push("Banned");
      if (state.nox > 0) feedback.push("Demo Nox added: " + state.nox);
      if (feedback.length) card.appendChild(el("div","admin-user-feedback",feedback.join(" · ")));
      userList.appendChild(card);
    }

    if (unlockForm) unlockForm.addEventListener("submit",function(event){
      event.preventDefault();
      const field = document.getElementById("admin-password");
      if (field) field.value = "";
      if (unlockMessage) unlockMessage.textContent = "This is a visual replica only; it does not check the real Rainway admin password.";
    });

    if (announcementForm) announcementForm.addEventListener("submit",function(event){
      event.preventDefault();
      state.announcement = announcementInput.value.trim();
      save();
      announcementPreview.textContent = state.announcement
        ? "Preview: " + state.announcement
        : "Announcement cleared.";
    });
    if (state.announcement && announcementPreview) announcementPreview.textContent = "Current demo announcement: " + state.announcement;

    if (catalogForm) catalogForm.addEventListener("submit",function(event){
      event.preventDefault();
      const item = {
        name:document.getElementById("catalog-name").value.trim(),
        type:document.getElementById("catalog-type").value,
        theme:document.getElementById("catalog-theme").value,
        price:document.getElementById("catalog-price").value,
        oldPrice:document.getElementById("catalog-old-price").value,
        limited:document.getElementById("catalog-limited").checked,
        description:document.getElementById("catalog-description").value.trim()
      };
      if (!item.name || item.price === "") return;
      state.items.push(item);
      save();
      catalogFeedback.textContent = "Demo item added: " + item.name;
      catalogPreview.hidden = false;
      catalogPreview.replaceChildren();
      const title = el("strong","",item.name);
      catalogPreview.appendChild(title);
      catalogPreview.appendChild(document.createTextNode(" · " + item.type + " · " + item.theme + " · " + item.price + " Nox"));
      if (item.oldPrice) catalogPreview.appendChild(document.createTextNode(" · Was " + item.oldPrice + " Nox"));
      if (item.limited) catalogPreview.appendChild(document.createTextNode(" · Limited edition"));
      if (item.description) catalogPreview.appendChild(document.createTextNode(" · " + item.description));
      catalogForm.reset();
    });

    renderUser();
  });
})();