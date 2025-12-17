const routes = [

    {path:"/"},

    {path:"/list"},

    { path:"/detail"}
]

const onRouteChange = async () => {
    console.log('onRouteChange executed.');
    const pathname = new URL(window.location).pathname;
    const current_site = document.querySelector('#current_site');
    const hero = document.querySelector('#hero');
    const current_heading = document.querySelector('#current_heading');
    let site_desc = document.querySelector('#site_desc');
    const tickets = await fetchSkiPass(pathname)
    current_heading.setAttribute("style", "position:relative;top: -4rem;");
    showCards(await tickets);
    if(pathname === '/'){
        showCards(await tickets);
        current_site.innerHTML = "Tollershop"
        current_heading.innerHTML = 'Ticketshop'
        current_heading.setAttribute("style", "font-size:12.25rem;position:relative;top:-4rem;");
        site_desc.setAttribute("style","display:block");
        hero.setAttribute("style","display:inline");
    }
    else if(pathname.startsWith('/list/')){
        let currentId = parseInt(pathname.substring(pathname.length-1));
        showCards(await tickets);
        console.log('On List Page');
        current_site.innerHTML = "Tickets"
        current_heading.innerHTML = 'All Products'
        current_heading.setAttribute("style", "font-size:7.25rem;position:absolute;top:11rem;");
        site_desc.setAttribute("style","display:block");
        hero.setAttribute("style","display:none");
        createPagination(await tickets.length);
    }
    else if(pathname.startsWith('/detail/')){
        let currentId = parseInt(pathname.substring(pathname.length-1));
        console.log('On Detail Page');
        current_site.innerHTML = "Tickets"
        current_heading.innerHTML =await tickets[currentId-1].title;
        current_heading.setAttribute("style", "font-size:7.25rem;position:absolute;top:11rem;");
        site_desc.innerHTML='<p>'+(await tickets[currentId-1]).detailledDescription+'</br>'+priceDisplay(await tickets,currentId-1)+'</p>';
        hero.setAttribute("style","display:inline");
        hero.setAttribute("src","https://images.unsplash.com/photo-"+ tickets[currentId-1].img);
    }
    else {
        current_heading.innerHTML = 'Error 404'
    }
}
onRouteChange();
window.addEventListener('popstate', (evt) => {
    
    onRouteChange();
})

console.log(window.location.pathname);
const allLinks = document.querySelectorAll('a')
allLinks.forEach((link) => {
    link.addEventListener('click', (evt) => {
        evt.preventDefault()
        history.pushState(null, "My new page", evt.target.href)
        onRouteChange();
        
    })
})

async function fetchSkiPass(current_path){
    var isFeatured = "";
    var url = 'https://my-json-server.typicode.com/j-handlechner/ticket-fake-api/tickets';
    if(current_path==='/'){
        isFeatured += '?isFeatured=true';
    }
    url += isFeatured;
    const response = await fetch(url)
    const res = await response.json();
    console.log(res);
    return res;
}

function priceDisplay(tickets,i){
    let ticket_price="";
        if(Object.hasOwn(tickets[i],"priceReduced")){
            ticket_price += '<span>'+tickets[i].price+'.00$</span> ' + tickets[i].priceReduced+ '.00$';
        }
        else{
            ticket_price += tickets[i].price+ '.00$';
        }
    return ticket_price;
}

async function createPagination(passAmount){
    document.querySelector('#pagination').innerHTML = '';
    const siteAmount = Math.ceil(passAmount/12);
    let pages="";
    console.log("expected amount of pages: " + siteAmount)
    for(var i = 0; i < siteAmount; i++){
        pages += "<li><a href=/list/" + (i+1) + ">"+(i+1)+"</li>";
    }
    document.querySelector('#pagination').innerHTML += '<ul><li><img src="assets/icons/arrow.svg" alt="arrow pointing left"></li>'+pages+'<li><img src="assets/icons/arrow.svg" alt="arrow pointing right"></li></ul>';
    console.log(document.querySelector('#pagination').innerHTML);
}

async function showCards(tickets){
    let card_grid=document.querySelector('.cards_grid');
    card_grid.innerHTML='';
    let displayFeature = "";
    for(var i = 0; i < Math.min(12,tickets.length); i++){
        let ticket_price=priceDisplay(tickets,tickets[i].id-1);
        if(Object.hasOwn(tickets[i],"isFeatured")){
            displayFeature='<p class = "featured">Featured</p>';
        }
        else{
            displayFeature='<p class = "featured" style="background-color:hsla(0, 0%, 0%, 0);"></p>'
        }
        let url = "https://images.unsplash.com/photo-"+ tickets[i].img;
        console.log(url);
        let img_url = (await fetch(url));
        console.log('hopefully an image url'+await img_url);
        card_grid.innerHTML += "<div id= card_" + (tickets[i].id) + '> <div class = "card">'+
        '<div class = "card_top">'+
          '<div class = "card_img" style="background-image: url('+url+')">'+
            displayFeature+
          '</div>'+
        '</div>'+
        '<div class = "card_bottom">'+
          '<div class = card_heading_desc>'+
            '<p class = "card_heading">'+ tickets[i].title + '</p>'+
            '<p class = "card_desc">'+ tickets[i].shortDescription + '</p>'+
          '</div>'+
          '<div class="card_price_button">'+
            '<p class = "card_price">'+ ticket_price +'</p>'+
            '<a href = "/detail/'+(tickets[i].id)+'"class = "button">See More</a>'+
          '</div>'+
        '</div>'+
        '</div>'+
      '</div>';
      document.querySelector('#card_'+(tickets[i].id)).setAttribute('style', 'grid_area:card_'+(i+1));
    }

}