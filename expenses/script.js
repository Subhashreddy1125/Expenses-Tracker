let expenses = JSON.parse(localStorage.getItem("expenses")) || []
let editId = null

let form = document.getElementById("form")
let list = document.getElementById("list")
let total = document.getElementById("total")
let empty = document.getElementById("empty")

let titleInput = document.getElementById("title")
let amountInput = document.getElementById("amount")
let categoryInput = document.getElementById("category")
let dateInput = document.getElementById("date")

let formBox = document.getElementById("formBox")
let openBtn = document.getElementById("openBtn")
let cancelBtn = document.getElementById("cancelBtn")
let formTitle = document.getElementById("formTitle")
let saveBtn = document.getElementById("saveBtn")

let today = new Date().toISOString().split("T")[0]
dateInput.setAttribute("max", today)

openBtn.addEventListener("click", function(){
  formBox.style.display = "block"
  openBtn.style.display = "none"
})

cancelBtn.addEventListener("click", resetForm)

form.addEventListener("submit", function(e){
  e.preventDefault()

  let title = titleInput.value.trim()
  let amount = parseFloat(amountInput.value)
  let category = categoryInput.value
  let date = dateInput.value

  if(!title || !amount || amount <= 0 || !category || !date) return
  if(date > today) return

  let item = {
    id: editId || Date.now().toString(),
    title: title,
    amount: amount,
    category: category,
    date: date
  }

  if(editId){
    let index = expenses.findIndex(x => x.id === editId)
    expenses[index] = item
  } else {
    expenses.push(item)
  }

  localStorage.setItem("expenses", JSON.stringify(expenses))

  resetForm()
  show()
})

function editItem(id){
  let item = expenses.find(x => x.id === id)

  titleInput.value = item.title
  amountInput.value = item.amount
  categoryInput.value = item.category
  dateInput.value = item.date

  editId = id
  formTitle.textContent = "Edit Expense"
  saveBtn.textContent = "Update Expense"

  formBox.style.display = "block"
  openBtn.style.display = "none"
}

function deleteItem(id){
  expenses = expenses.filter(x => x.id !== id)
  localStorage.setItem("expenses", JSON.stringify(expenses))
  show()
}

function resetForm(){
  form.reset()
  editId = null
  formTitle.textContent = "Add Expense"
  saveBtn.textContent = "Add Expense"
  formBox.style.display = "none"
  openBtn.style.display = "block"
}

function show(){
  let data = filterData([...expenses])
  data = sortData(data)

  list.innerHTML = ""
  let sum = 0

  if(data.length === 0){
    empty.style.display = "block"
  } else {
    empty.style.display = "none"
  }

  data.forEach(x=>{
    sum += x.amount

    let div = document.createElement("div")
    div.className = "item"

    div.innerHTML = `
      <div>
        <strong>${x.title}</strong>
        <span class="tag ${x.category}">${x.category}</span>
        <div style="font-size:12px;color:#666">${x.date}</div>
      </div>
      <div>
        <strong>₹ ${x.amount.toFixed(2)}</strong>
        <button onclick="editItem('${x.id}')">Edit</button>
        <button onclick="deleteItem('${x.id}')">Delete</button>
      </div>
    `
    list.appendChild(div)
  })

  total.textContent = sum.toFixed(2)
}

function filterData(arr){
  let cat = document.getElementById("filterCategory").value
  let from = document.getElementById("fromDate").value
  let to = document.getElementById("toDate").value

  return arr.filter(x=>{
    if(cat && x.category !== cat) return false
    if(from && x.date < from) return false
    if(to && x.date > to) return false
    return true
  })
}
function deleteItem(id){

  let confirmDelete = confirm("Are you sure you want to delete this expense?")

  if(!confirmDelete){
    return
  }

  expenses = expenses.filter(x => x.id !== id)

  localStorage.setItem("expenses", JSON.stringify(expenses))

  show()
}

function sortData(arr){
  let field = document.getElementById("sortField").value
  let order = document.getElementById("sortOrder").value

  arr.sort((a,b)=>{
    if(field === "amount") return a.amount - b.amount
    if(field === "category") return a.category.localeCompare(b.category)
    return new Date(a.date) - new Date(b.date)
  })

  return order === "asc" ? arr : arr.reverse()
}

document.querySelectorAll(".filters select, .filters input")
.forEach(x => x.addEventListener("change", show))

show()