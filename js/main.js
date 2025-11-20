document.addEventListener('DOMContentLoaded',()=>{
  const yearEl=document.getElementById('year');yearEl.textContent=new Date().getFullYear();

  const products=[
    {id:1,name:'Bunga Kerajinan dari Pipa Bulu',price:120000,img:'images/hbd.jpg'},
    {id:2,name:'Plakat / Acrylic Gift',price:150000,img:'images/bungakawat.jpg'},
    {id:3,name:'Kerajinan Rotan / Anyaman',price:200000,img:'images/kerajinan.jpg'},
      {id:4,name:'Sagu Klepon Cookies',price:180000,img:'images/kue.jpg'},
      {id:5,name:'Standing Flower untuk Event / Dekorasi',price:210000,img:'images/WhatsApp Image 2025-11-19 at 12.52.39_8841f7dc.jpg'},
      {id:6,name:'Buket Premium',price:275000,img:'images/Screenshot 2025-11-20 170427.png'}
    ];

  const productGrid=document.getElementById('productGrid');
  const cartBtn=document.getElementById('cartBtn');
  const cartCount=document.getElementById('cartCount');
  const cartModal=document.getElementById('cartModal');
  const closeCart=document.getElementById('closeCart');
  const cartItemsEl=document.getElementById('cartItems');
  const cartTotalEl=document.getElementById('cartTotal');

  function renderProducts(){
    productGrid.innerHTML='';
    products.forEach((p, index)=>{
      const card=document.createElement('div');card.className='product-card fade-in-up';
      // staggered animation delay
      card.style.animationDelay = (index * 80) + 'ms';
      const imgEl=document.createElement('img');imgEl.src=p.img;imgEl.alt=p.name;imgEl.className='product-img';imgEl.loading='lazy';
      const h3=document.createElement('h3');h3.textContent=p.name;
      const price=document.createElement('div');price.className='price';price.textContent='Rp '+p.price.toLocaleString('id-ID');
      const btn=document.createElement('button');btn.className='btn';btn.textContent='Tambah ke Keranjang';btn.addEventListener('click',()=>{addToCart(p)});
      card.appendChild(imgEl);card.appendChild(h3);card.appendChild(price);card.appendChild(btn);
      productGrid.appendChild(card);
    });
  }

  function getCart(){
    return JSON.parse(localStorage.getItem('buket_cart')||'[]');
  }
  function saveCart(c){localStorage.setItem('buket_cart',JSON.stringify(c));}

  function addToCart(product){
    const c=getCart();
    const found=c.find(i=>i.id===product.id);
    if(found) found.qty+=1; else c.push({id:product.id,name:product.name,price:product.price,qty:1});
    saveCart(c);updateCartUI();
    // micro interaction: brief toast and mini-cart update
    showToast('Produk ditambahkan ke keranjang');
    renderMiniCart();
  }

  function updateCartUI(){
    const c=getCart();
    const count=c.reduce((s,i)=>s+i.qty,0);
    cartCount.textContent=count;
    cartItemsEl.innerHTML='';
    let total=0;
    if(c.length===0){cartItemsEl.innerHTML='<p>Keranjang kosong</p>'}
    c.forEach(i=>{
      total+=i.price*i.qty;
      const div=document.createElement('div');div.className='cart-item';
      div.innerHTML=`<div>${i.name} <small> x${i.qty}</small></div><div>Rp ${ (i.price*i.qty).toLocaleString('id-ID')}</div>`;
      cartItemsEl.appendChild(div);
    });
    cartTotalEl.textContent=total.toLocaleString('id-ID');
  }

  /* ------------------ Cart Section (in-page) ------------------ */
  function renderCartSection(){
    const list = getCart();
    const emptyMsg = document.getElementById('cartEmptyMsg');
    const cartTable = document.getElementById('cartTable');
    const tbody = document.getElementById('cartTableBody');
    const totalEl = document.getElementById('cartSectionTotal');
    if(!tbody) return;
    if(list.length===0){
      emptyMsg.style.display='block'; cartTable.style.display='none';
      return;
    }
    emptyMsg.style.display='none'; cartTable.style.display='block';
    tbody.innerHTML='';
    let total=0;
    list.forEach(item=>{
      const tr = document.createElement('tr');
      const subtotal = item.price * item.qty; total += subtotal;
      tr.innerHTML = `
        <td>${escapeHtml(item.name)}</td>
        <td>Rp ${item.price.toLocaleString('id-ID')}</td>
        <td>
          <input type="number" min="1" value="${item.qty}" data-id="${item.id}" class="cart-qty">
        </td>
        <td>Rp ${subtotal.toLocaleString('id-ID')}</td>
        <td><button class="cart-remove cart-action-btn" data-id="${item.id}">Hapus</button></td>
      `;
      tbody.appendChild(tr);
    });
    totalEl.textContent = total.toLocaleString('id-ID');

    // attach handlers
    tbody.querySelectorAll('.cart-qty').forEach(inp=>{
      inp.addEventListener('change', (e)=>{
        const id = Number(e.target.dataset.id); let v = Number(e.target.value);
        if(v < 1) v = 1; e.target.value = v;
        const c = getCart(); const it = c.find(x=>x.id===id); if(it){ it.qty = v; saveCart(c); updateCartUI(); renderCartSection(); }
      });
    });
    tbody.querySelectorAll('.cart-remove').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        const id = Number(e.target.dataset.id);
        let c = getCart(); c = c.filter(x=>x.id!==id); saveCart(c); updateCartUI(); renderCartSection();
      });
    });
  }

  // show checkout form
  const cartCheckoutBtn = document.getElementById('cartCheckoutBtn');
  if(cartCheckoutBtn){
    cartCheckoutBtn.addEventListener('click', ()=>{
      document.getElementById('checkoutFormWrap').style.display='block';
      document.getElementById('cartTable').scrollIntoView({behavior:'smooth'});
    });
  }

  // cancel checkout
  const cancelCheckout = document.getElementById('cancelCheckout');
  if(cancelCheckout){ cancelCheckout.addEventListener('click', ()=>{ document.getElementById('checkoutFormWrap').style.display='none'; }); }

  // handle checkout submission
  const checkoutForm = document.getElementById('checkoutForm');
  if(checkoutForm){
    checkoutForm.addEventListener('submit', function(e){
      e.preventDefault();
      const name = document.getElementById('orderName').value.trim();
      const phone = document.getElementById('orderPhone').value.trim();
      const address = document.getElementById('orderAddress').value.trim();
      const payment = document.getElementById('orderPayment').value;
      const statusEl = document.getElementById('orderStatus');
      const items = getCart();
      if(items.length===0){ statusEl.textContent='Keranjang kosong.'; return; }
      const total = items.reduce((s,i)=>s+i.price*i.qty,0);
      // show confirmation modal with order preview
      const orderPreviewEl = document.getElementById('orderPreview');
      if(!orderPreviewEl) return;
      orderPreviewEl.innerHTML = '';
      const ul = document.createElement('div');
      ul.innerHTML = `<p><strong>Nama:</strong> ${escapeHtml(name)}<br><strong>Telp:</strong> ${escapeHtml(phone)}<br><strong>Alamat:</strong> ${escapeHtml(address)}<br><strong>Pembayaran:</strong> ${escapeHtml(payment)}</p>`;
      const listWrap = document.createElement('div');
      listWrap.innerHTML = '<strong>Ringkasan Produk:</strong>';
      const table = document.createElement('table'); table.style.width='100%'; table.style.marginTop='8px';
      table.innerHTML = '<thead><tr><th>Produk</th><th>Qty</th><th>Subtotal</th></tr></thead>';
      const tb = document.createElement('tbody');
      items.forEach(it=>{ const row = document.createElement('tr'); row.innerHTML = `<td>${escapeHtml(it.name)}</td><td>${it.qty}</td><td>Rp ${(it.price*it.qty).toLocaleString('id-ID')}</td>`; tb.appendChild(row); });
      table.appendChild(tb);
      const totalElPreview = document.createElement('div'); totalElPreview.style.marginTop='8px'; totalElPreview.innerHTML = `<strong>Total:</strong> Rp ${total.toLocaleString('id-ID')}`;
      orderPreviewEl.appendChild(ul); orderPreviewEl.appendChild(listWrap); orderPreviewEl.appendChild(table); orderPreviewEl.appendChild(totalElPreview);

      const orderModal = document.getElementById('orderModal');
      const confirmBtn = document.getElementById('confirmOrderBtn');
      const cancelBtn = document.getElementById('cancelOrderBtn');
      orderModal.style.display='flex'; orderModal.setAttribute('aria-hidden','false');

      function closeOrderModal(){ orderModal.style.display='none'; orderModal.setAttribute('aria-hidden','true'); }

      // ensure we don't double-bind handlers
      confirmBtn.onclick = function(){
        // generate friendly order id
        const seqKey = 'buket_order_seq';
        let seq = Number(localStorage.getItem(seqKey) || '0'); seq += 1; localStorage.setItem(seqKey, String(seq));
        const now = new Date();
        const y = now.getFullYear(); const m = String(now.getMonth()+1).padStart(2,'0'); const d = String(now.getDate()).padStart(2,'0');
        const idStr = `FL-${y}${m}${d}-${String(seq).padStart(4,'0')}`;

        const ordersKey = 'buket_orders';
        const orders = JSON.parse(localStorage.getItem(ordersKey) || '[]');
        const order = {orderId:idStr,id:Date.now(),name:name,phone:phone,address:address,payment:payment,items:items,total:total,ts:Date.now()};
        orders.push(order); localStorage.setItem(ordersKey, JSON.stringify(orders));

        // clear cart and update UI
        saveCart([]); updateCartUI(); renderCartSection();
        checkoutForm.reset(); document.getElementById('checkoutFormWrap').style.display='none';
        closeOrderModal();

        // show toast with order id
        const toast = document.getElementById('toast'); if(toast){ toast.textContent = `Pesanan dibuat: ${idStr}`; toast.style.display='block'; setTimeout(()=>{ toast.style.display='none'; },6000); }
        if(statusEl) statusEl.textContent = `Pesanan ${idStr} berhasil dibuat.`; setTimeout(()=>{ if(statusEl) statusEl.textContent=''; },5000);
      };

      cancelBtn.onclick = function(){ closeOrderModal(); };
    });
  }

  // initial render of cart section
  renderCartSection();

  /* ------------------ Testimonials (localStorage) ------------------ */
  const testiKey = 'buket_testimonials';

  function escapeHtml(str){
    return String(str).replace(/[&<>\"]/g, s=>({
      '&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'
    }[s]));
  }

  function getTestimonials(){
    return JSON.parse(localStorage.getItem(testiKey) || 'null') || [
      {name:'Siti',message:'Buketnya cantik dan kualitasnya bagus. Pengiriman tepat waktu.',ts:Date.now()-86400000},
      {name:'Andi',message:'Paket rapi, bunga segar. Recommended!',ts:Date.now()-43200000}
    ];
  }

  function saveTestimonials(list){
    localStorage.setItem(testiKey, JSON.stringify(list));
  }

  function renderTestimonials(){
    const listEl = document.getElementById('testimonialsList');
    if(!listEl) return;
    const items = getTestimonials().slice().reverse();
    listEl.innerHTML = '';
    items.forEach(it=>{
      const div = document.createElement('div');
      div.className = 'testimonial-item';

      // avatar (initials)
      const avatar = document.createElement('div'); avatar.className = 'testimonial-avatar';
      const initials = (it.name||'U').split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase();
      avatar.textContent = initials;

      // body (meta + message)
      const body = document.createElement('div'); body.className = 'testimonial-body';
      const meta = document.createElement('div'); meta.className='testimonial-meta';
      const date = new Date(it.ts);
      meta.textContent = `${escapeHtml(it.name)} — ${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
      const msg = document.createElement('div'); msg.className='testimonial-message'; msg.innerHTML = escapeHtml(it.message).replace(/\n/g,'<br>');

      body.appendChild(meta);
      body.appendChild(msg);
      div.appendChild(avatar);
      div.appendChild(body);
      listEl.appendChild(div);
    });
  }

  // handle form submit
  const testiForm = document.getElementById('testiForm');
  if(testiForm){
    testiForm.addEventListener('submit', function(e){
      e.preventDefault();
      const name = document.getElementById('testiName').value.trim();
      const message = document.getElementById('testiMessage').value.trim();
      const statusEl = document.getElementById('testiStatus');
      if(!name || !message){ statusEl.textContent = 'Silakan isi nama dan pesan.'; return; }
      const list = getTestimonials();
      list.push({name:name,message:message,ts:Date.now()});
      saveTestimonials(list);
      renderTestimonials();
      testiForm.reset();
      if(statusEl){ statusEl.textContent = 'Terima kasih! Testimoni Anda telah ditambahkan.'; setTimeout(()=>statusEl.textContent='',4000); }
    });
  }

  cartBtn.addEventListener('click',()=>{cartModal.style.display='block';cartModal.setAttribute('aria-hidden','false')});
  closeCart.addEventListener('click',()=>{cartModal.style.display='none';cartModal.setAttribute('aria-hidden','true')});
  document.getElementById('checkoutBtn').addEventListener('click',()=>{
    alert('Ini demo checkout. Anda dapat integrasikan gateway pembayaran nanti.');
  });

  /* Mini-cart behaviors */
  const miniCartBtn = document.getElementById('cartBtn');
  const miniCartEl = document.getElementById('miniCart');
  function renderMiniCart(){
    const items = getCart();
    const container = document.getElementById('miniCartItems');
    if(!container) return;
    if(items.length===0){ container.innerHTML='(Kosong)'; return; }
    container.innerHTML='';
    items.slice(0,4).forEach(it=>{
      const d = document.createElement('div'); d.className='item'; d.innerHTML = `<div>${escapeHtml(it.name)}</div><div> x${it.qty}</div>`;
      container.appendChild(d);
    });
    if(items.length>4){ const more = document.createElement('div'); more.style.marginTop='6px'; more.textContent = `+ ${items.length-4} lainnya`; container.appendChild(more); }
  }

  if(miniCartBtn){
    miniCartBtn.addEventListener('click', (e)=>{
      e.stopPropagation(); if(!miniCartEl) return;
      const shown = miniCartEl.style.display==='block'; miniCartEl.style.display = shown ? 'none' : 'block'; miniCartEl.setAttribute('aria-hidden', String(shown)); renderMiniCart();
    });
    // hide when clicking elsewhere
    document.addEventListener('click', ()=>{ if(miniCartEl) miniCartEl.style.display='none'; });
    miniCartEl.addEventListener('click', (e)=>{ e.stopPropagation(); });
  }

  /* Image preview modal */
  function createImageModal(){
    const modal = document.createElement('div'); modal.className='image-modal'; modal.style.display='none';
    const img = document.createElement('img'); modal.appendChild(img);
    modal.addEventListener('click', ()=>{ modal.style.display='none'; });
    document.body.appendChild(modal);
    return modal;
  }
  const imageModal = createImageModal();
  // open on product image click
  document.addEventListener('click', (e)=>{
    const t = e.target;
    if(t && t.tagName==='IMG' && t.classList.contains('product-img')){
      imageModal.querySelector('img').src = t.src; imageModal.style.display='flex';
    }
  });

  /* Toast helper */
  function showToast(msg, ms=4500){
    const toast = document.getElementById('toast'); if(!toast) return;
    toast.textContent = msg; toast.classList.remove('hide'); toast.classList.add('show');
    setTimeout(()=>{ toast.classList.remove('show'); toast.classList.add('hide'); }, ms);
  }

  // initial mini-cart render
  renderMiniCart();

  renderProducts();updateCartUI();
});
