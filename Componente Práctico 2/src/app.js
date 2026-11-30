// 1. VECTORES (arreglos de arreglos)
// Vector de clientes: cada cliente es un sub-arreglo
// Índices: [0]=DNI, [1]=Nombre, [2]=Saldo, [3]=Password
const clientes = []
// Vector de movimientos: cada movimiento es un sub-arreglo
// Índices: [0]=DNI, [1]=Tipo, [2]=Descripción, [3]=Monto, [4]=Fecha
const movimientos = []

// Posición (en el vector clientes) del cliente con sesión activa
// -1 significa que nadie ha iniciado sesión
let clienteActual = -1

// 2. FUNCIONES DE APOYO
// Devuelve true si el texto tiene solo dígitos del 0 al 9
function fnSoloNumeros(texto) {
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] < '0' || texto[i] > '9') {
      return false
    }
  }
  return true
}

// Busca un DNI en el vector clientes. Devuelve la posición o -1
function fnBuscarCliente(dni) {
  for (let i = 0; i < clientes.length; i++) {
    if (clientes[i][0] == dni) {
      return i
    }
  }
  return -1
}

// Guarda un movimiento en el vector movimientos
function fnRegistrarMovimiento(tipo, descripcion, monto) {
  const fecha = new Date().toLocaleString()
  const dni = clientes[clienteActual][0]
  movimientos[movimientos.length] = [dni, tipo, descripcion, monto, fecha]
}

// Actualiza saldo, nombre y movimientos en TODAS las pantallas
function fnActualizarPantallas() {
  const cliente = clientes[clienteActual]

  // Saldo en las 4 pantallas (retiro, depósito, pago, consulta)
  const saldos = document.querySelectorAll('.atm-balance span')
  for (let i = 0; i < saldos.length; i++) {
    saldos[i].textContent = '$' + cliente[2].toFixed(2)
  }

  // Nombre del cliente en la pantalla de bienvenida
  document.querySelector('#pantalla-bienvenida h2').textContent = 'Bienvenido, ' + cliente[1]

  // Últimos 5 movimientos del cliente (de atrás hacia adelante)
  let texto = 'Últimos movimientos:'
  let cantidad = 0
  for (let i = movimientos.length - 1; i >= 0; i--) {
    if (movimientos[i][0] == cliente[0] && cantidad < 5) {
      texto = texto + '<br>' + movimientos[i][2] + ' $' + movimientos[i][3] + ' (' + movimientos[i][4] + ')'
      cantidad++
    }
  }
  if (cantidad == 0) {
    texto = texto + '<br>Sin movimientos'
  }
  document.querySelector('#pantalla-consulta .atm-summary').innerHTML = texto
    document.querySelector('#pantalla-consulta .atm-summary').innerHTML = texto

  console.table(clientes)      // va mostrar la info de los movimientos
  console.table(movimientos)   //
}

// 3. REGISTRO DE CLIENTES
const btnRegistrar = document.querySelector('#pantalla-registro .atm-btn-acceder')

btnRegistrar.addEventListener('click', function (e) {
  e.preventDefault() // evita que el formulario se envíe

  const dni = document.getElementById('reg-dni').value
  const nombre = document.getElementById('reg-nombre').value
  const capital = document.getElementById('reg-capital').value
  const pass = document.getElementById('reg-pass').value

  // Validar DNI: 6 a 10 dígitos numéricos
  if (dni.length < 6 || dni.length > 10 || !fnSoloNumeros(dni)) {
    alert('El DNI debe tener entre 6 y 10 dígitos numéricos.')
    return
  }

  // Validar DNI no duplicado
  if (fnBuscarCliente(dni) != -1) {
    alert('El DNI ya está registrado.')
    return
  }

  // Validar nombre
  if (nombre == '') {
    alert('Debe ingresar el nombre completo.')
    return
  }

  // Validar capital inicial
  if (capital == '' || Number(capital) < 0) {
    alert('El capital inicial debe ser un número igual o mayor a 0.')
    return
  }

  // Validar contraseña: exactamente 4 dígitos
  if (pass.length != 4 || !fnSoloNumeros(pass)) {
    alert('La contraseña debe tener exactamente 4 dígitos numéricos.')
    return
  }

  // Todo correcto: agregar al vector de clientes
  clientes[clientes.length] = [dni, nombre, Number(capital), pass]
  console.table(clientes)   // < va mostrar en la consola la info guardada de credenciales
  alert('Cliente registrado correctamente.')
  // Limpiar campos y volver al login

  document.getElementById('reg-dni').value = ''
  document.getElementById('reg-nombre').value = ''
  document.getElementById('reg-capital').value = ''
  document.getElementById('reg-pass').value = ''
  document.getElementById('login').checked = true
})

// 4. INICIO DE SESIÓN
const btnAcceder = document.querySelector('#pantalla-login .atm-btn-acceder')

btnAcceder.addEventListener('click', function (e) {
  const dni = document.getElementById('dni-login').value
  const pass = document.getElementById('pass-login').value

  const posicion = fnBuscarCliente(dni)

  // Validar que el DNI exista
  if (posicion == -1) {
    e.preventDefault() // evita pasar a la pantalla de bienvenida
    alert('El DNI no existe.')
    return
  }

  // Validar que la contraseña coincida
  if (clientes[posicion][3] != pass) {
    e.preventDefault()
    alert('Contraseña incorrecta.')
    return
  }

  // Credenciales correctas: se guarda la sesión activa
  clienteActual = posicion
  document.getElementById('pass-login').value = ''
  fnActualizarPantallas()
})

// 5. RETIRO
function fnRetirar(monto) {
  if (isNaN(monto) || monto <= 0) {
    alert('El monto debe ser mayor a 0.')
    return
  }
  if (monto % 10 != 0) {
    alert('El monto debe ser múltiplo de $10.')
    return
  }
  if (monto > clientes[clienteActual][2]) {
    alert('Saldo insuficiente.')
    return
  }

  // Actualizar saldo en el vector y registrar movimiento
  clientes[clienteActual][2] = clientes[clienteActual][2] - monto
  fnRegistrarMovimiento('retiro', 'Retiro de efectivo', monto)
  fnActualizarPantallas()

  document.getElementById('monto-retiro').value = ''
  ocultarRetiroMonto()
  alert('Retiro exitoso. Nuevo saldo: $' + clientes[clienteActual][2].toFixed(2))
}

// Delegación de eventos: un solo escuchador en la pantalla
// atiende todos los botones de adentro
document.getElementById('pantalla-retiro').addEventListener('click', function (e) {
  const elemento = e.target

  // Botones de montos predefinidos ($10, $20, ... )
  if (elemento.classList.contains('atm-billete-btn')) {
    const texto = elemento.textContent
    if (texto != 'Otros') {
      fnRetirar(Number(texto.substring(1))) // quita el símbolo $
    }
  }

  // Botón "Retirar" del monto personalizado
  if (elemento.classList.contains('atm-btn-retirar')) {
    fnRetirar(Number(document.getElementById('monto-retiro').value))
  }
})

// 6. DEPÓSITO
function fnDepositar(monto) {
  if (isNaN(monto) || monto <= 0) {
    alert('El monto debe ser mayor a 0.')
    return
  }
  if (monto % 10 != 0) {
    alert('El monto debe ser múltiplo de $10.')
    return
  }

  clientes[clienteActual][2] = clientes[clienteActual][2] + monto
  fnRegistrarMovimiento('deposito', 'Depósito de efectivo', monto)
  fnActualizarPantallas()

  document.getElementById('monto-deposito').value = ''
  ocultarDepositoMonto()
  alert('Depósito exitoso. Nuevo saldo: $' + clientes[clienteActual][2].toFixed(2))
}

document.getElementById('pantalla-deposito').addEventListener('click', function (e) {
  const elemento = e.target

  if (elemento.classList.contains('atm-billete-btn')) {
    const texto = elemento.textContent
    if (texto != 'Otros') {
      fnDepositar(Number(texto.substring(1)))
    }
  }

  if (elemento.classList.contains('atm-btn-retirar')) {
    fnDepositar(Number(document.getElementById('monto-deposito').value))
  }
})

// 7. PAGO DE SERVICIOS
const btnPagar = document.querySelector('#pantalla-pago .atm-btn-action')

btnPagar.addEventListener('click', function (e) {
  e.preventDefault() // evita que se recargue la página

  const servicio = document.getElementById('servicio-pago').value
  const monto = Number(document.getElementById('monto-pago').value)

  if (servicio == '') {
    alert('Debe ingresar el nombre del servicio.')
    return
  }
  if (isNaN(monto) || monto <= 0) {
    alert('El monto debe ser mayor a 0.')
    return
  }
  if (monto > clientes[clienteActual][2]) {
    alert('Saldo insuficiente.')
    return
  }

  clientes[clienteActual][2] = clientes[clienteActual][2] - monto
  fnRegistrarMovimiento('pago', 'Pago de ' + servicio, monto)
  fnActualizarPantallas()

  document.getElementById('servicio-pago').value = ''
  document.getElementById('monto-pago').value = ''
  alert('Pago exitoso. Nuevo saldo: $' + clientes[clienteActual][2].toFixed(2))
})

// 8. MOSTRAR / OCULTAR CAMPO DE MONTO PERSONALIZADO
function mostrarRetiroMonto(valor) {
    var campo = document.querySelector('.retiro-monto-personalizado');
    if(valor === 'otros') {
        campo.style.display = 'flex';
    } else {
        campo.style.display = 'none';
        // Aquí se puede mostrar un mensaje o simular la acción de retiro
    }
}
function mostrarDepositoMonto(valor) {
    var campo = document.querySelector('.deposito-monto-personalizado');
    if(valor === 'otros') {
        campo.style.display = 'flex';
    } else {
        campo.style.display = 'none';
        // Aquí se puede mostrar un mensaje o simular la acción de depósito
    }
}

function ocultarRetiroMonto() {
  document.querySelector('.retiro-monto-personalizado').style.display = 'none'
}

function ocultarDepositoMonto() {
  document.querySelector('.deposito-monto-personalizado').style.display = 'none'
}


