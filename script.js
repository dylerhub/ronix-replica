document.addEventListener("DOMContentLoaded",function(){
  const menuButton=document.querySelector(".menu-toggle");
  const sideMenu=document.querySelector(".sidebar");
  if(menuButton&&sideMenu){
    menuButton.addEventListener("click",function(event){
      event.stopPropagation();
      const isOpen=sideMenu.classList.toggle("menu-open");
      menuButton.setAttribute("aria-expanded",String(isOpen));
      menuButton.setAttribute("aria-label",isOpen?"Close navigation menu":"Open navigation menu");
    });
    document.addEventListener("click",function(event){
      if(!sideMenu.contains(event.target)&&!menuButton.contains(event.target)){
        sideMenu.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded","false");
        menuButton.setAttribute("aria-label","Open navigation menu");
      }
    });
    document.addEventListener("keydown",function(event){
      if(event.key==="Escape"){
        sideMenu.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded","false");
        menuButton.setAttribute("aria-label","Open navigation menu");
      }
    });
  }

  document.querySelectorAll('a[href="#"]').forEach(function(link){
    link.addEventListener("click",function(event){event.preventDefault();});
  });
  const searchButton=document.querySelector(".search button");
  const searchInput=document.querySelector(".search input");
  if(searchButton&&searchInput){
    searchButton.addEventListener("click",function(){
      const query=searchInput.value.trim();
      if(query) alert("RONIX search will be connected when search is implemented.");
    });
    searchInput.addEventListener("keydown",function(event){
      if(event.key==="Enter"&&searchInput.value.trim()) searchButton.click();
    });
  }
});