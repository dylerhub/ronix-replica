document.addEventListener("DOMContentLoaded",function(){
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