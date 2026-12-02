(() => {
  const listingsKey = 'skx_listings_v1'

  let listings = JSON.parse(localStorage.getItem(listingsKey) || '[]')

  const el = (id) => document.getElementById(id)
  const form = el('listingForm')
  const listNode = el('listingList')
  const tagFilter = el('tagFilter')
  const search = el('search')

  function save(){ localStorage.setItem(listingsKey, JSON.stringify(listings)) }

  function render(){
    listNode.innerHTML = ''
    const q = (search.value||'').toLowerCase().trim()
    const filtered = listings.filter(l => {
      if(!q) return true
      return l.title.toLowerCase().includes(q) || l.tags.join(' ').includes(q) || (l.location||'').toLowerCase().includes(q)
    })

    filtered.forEach((l,idx)=>{
      const li = document.createElement('li')
      li.className = 'card'
      li.innerHTML = `<strong>${escapeHtml(l.title)}</strong>
        <div class='meta'>${escapeHtml(l.location||'')}</div>
        <p>${escapeHtml(l.desc)}</p>
        <div>${l.tags.map(t=>`<span class='tag'>${escapeHtml(t)}</span>`).join(' ')} </div>
        <div style='margin-top:8px'><button data-idx='${idx}' class='btn small'>Contact</button> <button data-idx='${idx}' class='btn alt small del'>Delete</button></div>`
      listNode.appendChild(li)
    })
    populateTagFilter()
  }

  function populateTagFilter(){
    const tags = new Set(listings.flatMap(l=>l.tags))
    tagFilter.innerHTML = '<option value="">All tags</option>' + [...tags].map(t=>`<option value="${t}">${t}</option>`).join('')
  }

  function escapeHtml(s){return String(s||'').replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;' })[c])}

  form.addEventListener('submit', e=>{
    e.preventDefault()
    const title = el('title').value.trim()
    const desc = el('desc').value.trim()
    const tags = (el('tags').value||'').split(',').map(s=>s.trim()).filter(Boolean)
    const location = el('location').value.trim()
    listings.unshift({title,desc,tags,location,created:Date.now()})
    save(); render(); form.reset();
  })

  el('clear').addEventListener('click', ()=>form.reset())
  search.addEventListener('input', render)
  tagFilter.addEventListener('change', ()=>{
    const v = tagFilter.value
    if(!v) listings = listings // no-op trigger render
    listNode.innerHTML = ''
    const filtered = v ? listings.filter(l=>l.tags.includes(v)) : listings
    filtered.forEach((l,idx)=>{
      const li = document.createElement('li')
      li.className = 'card'
      li.innerHTML = `<strong>${escapeHtml(l.title)}</strong><p>${escapeHtml(l.desc)}</p><div>${l.tags.map(t=>`<span class='tag'>${escapeHtml(t)}</span>`).join(' ')}</div>`
      listNode.appendChild(li)
    })
  })

  listNode.addEventListener('click', e=>{
    const btn = e.target.closest('button')
    if(!btn) return
    const idx = Number(btn.dataset.idx)
    if(btn.classList.contains('del')){
      listings.splice(idx,1); save(); render()
    } else if(btn.textContent.includes('Contact')){
      alert('Contact feature: please exchange messages externally for this demo.')
    }
  })

  // initial render
  render()
})()
