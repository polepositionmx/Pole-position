/* FIAS · Banco de diálogos de reuniones (solo texto, sin lógica).
   Cada entrada puede llevar una condición: "condicion|texto". Sin "|" = siempre vale.
   Condiciones: se combinan con & y se niegan con !  (ej. "fans&!own|...").
   Banderas disponibles: own, ag, fans, ecmAlto, ecmBajo, sobreCoche, bajoCoche, salida, bajoClau, hasClau, ult, dnf,
   mejorCompa, peorCompa, valorAlto, sueldoAlto, moPos, moNeg, topeJusto, gano, podio, cocheFuerte, cocheDebil,
   cocheSube, cocheBaja, rot.
   Variables: {pn} piloto, {jn} jefe, {ag} agente, {s} oferta, {d} petición, {y} años, {v} valor, {sal} sueldo actual,
   {ecm}, {pos} puestos vs coche, {car} puntos del coche, {mx} máximo, {top} tope de nómina, {eq} equipo, {clau} cláusula,
   {rot} rotura, {cmp} compañero, {fan} equipos interesados, {hasta} fin de contrato, {n} carreras de plazo, {dnf}. */
window.DLG={
saludo:{
 ahorrador:["Gracias por venir. Voy a ser claro y con los números delante.","Adelante. Tengo las cuentas abiertas, así que vamos con orden."],
 leal:["Me alegra tenerte aquí. En esta casa se habla con franqueza y con cariño.","Gracias por venir. Quería hablarlo con calma, sin prisas."],
 impaciente:["Voy directo al grano, que hay mucho trabajo.","Gracias por venir rápido. Tengo poco tiempo y mucho que decir."],
 agresivo:["Siéntate. Esto no es una charla de cortesía.","Vamos a hablar claro, sin rodeos ni diplomacias."]},

/* Lo que dice el jefe para abrir el tema, según el motivo de la reunión */
motivo:{
 "Retención":[
  "fans&ecmAlto|Rindes como pocos y {fan} te anda rondando. No pienso quedarme de brazos cruzados: quiero asegurar tu continuidad.",
  "fans|Me consta que {fan} ha preguntado por ti. Prefiero hablarlo ahora que enterarme por la prensa.",
  "sobreCoche|Sacas {pos} puestos más de lo que da el coche. Eso no pasa desapercibido, ni aquí ni fuera.",
  "valorAlto|Tu valor estimado ronda los {v} y hoy cobras {sal}. Esa diferencia es un riesgo para mí y lo sabes.",
  "gano|Después de esa victoria, cualquiera querría a mi piloto en su coche. Quiero blindarte.",
  "Eres pieza clave del plan de {eq}. Quiero hablar de tu futuro antes de que lo haga otro."],
 "Renovación":[
  "ecmAlto|Tu ECM es {ecm} y no voy a esconder que quiero renovarte. Hablemos de cómo.",
  "sobreCoche|Rindes {pos} puestos por encima de tu coche. Merece una renovación seria.",
  "bajoCoche|Quiero renovarte, pero rindes {pos} puestos por debajo de lo que da el coche, y tu ECM es {ecm}. Eso pesa.",
  "ecmBajo|Tu contrato termina y tu ECM es {ecm}. Puedo renovarte, pero tendrá que ser con prudencia.",
  "Se acaba tu contrato en T{hasta} y quiero resolver tu futuro cuanto antes."],
 "Oferta":[
  "ecmAlto|Llevo tiempo siguiéndote: ECM de {ecm}, y encajas en lo que busco para mi segundo asiento. Quiero ficharte.",
  "sobreCoche|Con el coche que tienes sacas {pos} puestos de más. Imagina lo que harías con uno de {car} puntos.",
  "Tengo un asiento libre y tu nombre está en mi lista. Vengo con una propuesta concreta para la temporada 9."],
 "Propuesta de representante":[
  "Tu representante me pidió esta reunión. Lo escucho, aunque ya aviso de que pago por rendimiento.",
  "ecmAlto|Me llamó {ag} y me habló de tu ECM de {ecm}. Me interesa, veamos si los números cuadran.",
  "Gracias por hacerme hueco. Mi plantilla tiene un tope de {top} y tengo que ver si cabes."],
 "Sueldo":[
  "valorAlto|Tu valor estimado es {v} y cobras {sal}. Entiendo que quieras revisarlo y estoy dispuesto a hablarlo.",
  "ecmAlto|Con un ECM de {ecm} sería injusto no sentarnos a revisar tu sueldo.",
  "Me dijiste que querías revisar tu sueldo. Aquí me tienes."],
 "Ultimátum":[
  "Esto es un ultimátum. Tu ECM es {ecm} y no es lo que necesita este equipo.",
  "bajoCoche|Rindes {pos} puestos por debajo de tu coche y tu ECM es {ecm}. Se acabó la paciencia: necesito un cambio ya.",
  "Te he citado por algo serio: o mejoras en las próximas carreras o abriré la puerta a otras opciones."],
 "Accidentes":[
  "dnf|Llevas {dnf} abandonos y cada reparación sale del presupuesto. Tenemos que hablar de eso.",
  "Hemos tenido demasiados abandonos y los daños se están comiendo el presupuesto. Quiero entender qué está pasando.",
  "sueldoAlto|Con lo que cobras no puedo permitirme un coche en el taller cada dos carreras."],
 "Rendimiento":[
  "bajoCoche|Estás rindiendo {pos} puestos por debajo de lo que da el coche. Con {car} puntos de coche, esto no cuadra.",
  "sobreCoche|Quería decírtelo a la cara: sacas {pos} puestos más de lo que da el coche. Estoy muy contento con tu trabajo.",
  "Quiero que hablemos de tu rendimiento; los números piden una conversación."],
 "Duelo interno":[
  "peorCompa|{cmp} te saca puestos de media y lo veo cada fin de semana. No quiero un número uno encubierto, pero tampoco un segundo que no pelea.",
  "mejorCompa|Le sacas ventaja a {cmp}, y eso tiene que ser una oportunidad, no un problema de vestuario. Hablemos del equilibrio.",
  "La diferencia con {cmp} se ve ya en la clasificación. Quiero que esto no se convierta en un conflicto."],
 "Cláusula":[
  "salida|Con la posición del equipo se activa tu cláusula de salida, y sé que lo tienes presente. Prefiero hablarlo contigo de frente.",
  "bajoClau|Tu ECM no llega a lo que marca tu cláusula: {clau}. Quiero que lo hablemos con transparencia.",
  "Tu cláusula está en riesgo y no quiero sorpresas: {clau}."],
 "Futuro":[
  "Voy a ser sincero: tu contrato termina y, de momento, no voy a renovarlo. Prefiero decírtelo ahora.",
  "Te cito para que no te enteres por terceros: por ahora no entras en mis planes de renovación."],
 "Felicitación":[
  "Quería felicitarte en persona por la victoria. Lo has hecho de maravilla.",
  "Esa victoria ha movido todo el paddock. Gracias, y ahora hablemos del proyecto."],
 "Evolución del coche":[
  "cocheSube|El desarrollo ha dado al coche {car} puntos de fuerza. Quiero fijar expectativas contigo.",
  "cocheBaja|El coche ha perdido fuerza y hoy tiene {car} puntos. Prefiero ser sincero con el plan de desarrollo.",
  "Hay novedades en el coche y quería contártelas antes de que lo leas por ahí."],
 "Queja":[
  "Me llegó tu mensaje. Soy todo oídos.",
  "Vi que no estás contento. Dime qué está pasando y lo hablamos sin filtro."],
 "_":["Quería hablar contigo de {eq}, de cómo vas y de lo que viene."]},

/* Cómo reacciona el piloto (o su agente) al oír el motivo */
reac:{
 ambicioso:{bien:["Me motiva oírlo. Quiero pelear por cosas grandes y aquí veo la ocasión.","Gracias, jefe. Sé lo que valgo y quiero demostrarlo todavía más."],
  mal:["No me gusta del todo, pero no me voy a esconder. Quiero mejorar y necesito herramientas.","Lo escucho, aunque creo que puedo dar mucho más si me ponen un buen coche."]},
 leal:{bien:["Me gusta que lo hables así. Yo aquí estoy a gusto y quiero devolver la confianza.","Te lo agradezco. Me siento parte de este proyecto."],
  mal:["Me duele oírlo, pero prefiero que me lo digas de frente. Voy a esforzarme.","Lo asumo. Soy de los que dan la cara, y lo sabes."]},
 orgulloso:{bien:["Hacía falta que alguien lo reconociera. Gracias.","Está bien que se vea. Llevo meses haciendo mi trabajo."],
  mal:["Entiendo el planteamiento, pero no todo depende de mí y creo que conviene decirlo.","No comparto todo, aunque respeto que lo plantees."]},
 prudente:{bien:["Gracias. Prefiero ir paso a paso, pero me alegra oírlo.","Lo agradezco. Quiero asegurar que todo quede claro y por escrito."],
  mal:["Entiendo. Antes de decir nada quiero ver los datos con calma.","Tomo nota. Me gustaría concretar qué se espera exactamente."]}},

/* Objetivo que fija el jefe */
objetivo:{
 "Accidentes":["Te marco un objetivo claro: terminar las próximas {n} carreras y reducir los daños. Terminar es lo primero, el ritmo viene después.",
  "Quiero ver {n} carreras seguidas sin abandonos propios. Si eso llega, hablamos de ritmo."],
 "Rendimiento":["bajoCoche|El objetivo: en las próximas {n} carreras, acercarte a lo que da el coche y puntuar con regularidad.",
  "sobreCoche|Sigue así y mantén el ritmo en las próximas {n} carreras. Eso abre conversaciones de futuro.",
  "Quiero ver una mejora clara en las próximas {n} carreras."],
 "Ultimátum":["Tienes {n} carreras para demostrar que mereces este asiento. Si no hay mejoría, la decisión será otra.",
  "El plazo son {n} carreras. Quiero ECM al alza y puntos en cada salida."],
 "Duelo interno":["Reglas claras: respeto entre los dos y nada de ordenes encubiertas. Quien rinda más, tendrá la prioridad en estrategia.",
  "Quiero que os empujéis, pero dentro de pista y con limpieza. Sin sorpresas entre vosotros."],
 "Cláusula":["Voy a mantenerte informado cada ronda de cómo está tu cláusula, sin sorpresas.",
  "Mi compromiso es hablarlo contigo antes de cada decisión que afecte a tu contrato."],
 "Futuro":["Si mejoras tus números, estoy dispuesto a reabrir la conversación. Tienes {n} carreras para convencerme.",
  "No es una puerta cerrada para siempre: tus resultados pueden cambiarlo."],
 "Felicitación":["Mantén esa regularidad y el proyecto crecerá contigo.","El siguiente paso es repetirlo. Vamos carrera a carrera."],
 "Evolución del coche":["cocheSube|Ahora tenemos que traducir esos puntos en resultados: te pido que exprimas el coche desde ya.",
  "cocheBaja|Sé que no es fácil, pero sigo contando contigo. Vamos a recuperar terreno con el desarrollo.",
  "Quiero que me ayudes con el feedback: lo que sientes tú en pista guía lo que desarrollamos."],
 "Queja":["Voy a tomar nota de lo que me dices y te doy una respuesta antes de la próxima ronda.",
  "No te prometo milagros, pero sí atender lo importante."],
 "Retención":["Mi plan es contar contigo. Quiero que sepas que no te voy a perder por despiste.",
  "Quiero que sigas siendo uno de los nuestros; en cuanto haya algo concreto, lo vemos."],
 "_":["Quiero que salgamos con algo claro de esta reunión."]},

/* Lo que pide el piloto en una charla (ask) */
pide:{
 coche:["Necesito que el coche me ayude. Si me dais mejoras, os respondo en pista.","El coche es parte del problema, jefe. Pido que se priorice mi feedback en el desarrollo."],
 tiempo:["Te pido un plazo razonable para demostrarlo, no solo una carrera.","Dame tiempo y un número claro de carreras para evaluarme."],
 datos:["Quiero ver los datos de fiabilidad del coche para separar lo que es mío de lo que no.","Pido que cada evaluación se haga con los datos delante, no solo con el resultado."],
 apoyo:["Necesito sentir que el equipo está conmigo: respaldo en las decisiones y en los micrófonos.","Quiero tu apoyo. Si lo siento, rindo más."],
 compa:["Pido igualdad de trato con {cmp}: mismas piezas y mismas estrategias.","No quiero favoritos en el box. Que se vea que somos iguales."],
 dinero:["Si hablamos de rendimiento, también hablemos de lo que cobro. Pido una revisión.","Creo que mi sueldo ya no refleja lo que aporto."]},

/* Respuesta del jefe a esa petición */
concede:{
 ahorrador:["Eso puedo concederlo, siempre que lo midamos con datos.","De acuerdo, no me cuesta mucho y puede dar resultado."],
 leal:["Por supuesto. Para eso estamos, lo tendrás.","Cuenta con ello. Si te ayudo yo, nos ayudamos todos."],
 impaciente:["Vale, hecho. Pero quiero ver resultados rápido.","Concedido. Que no se alargue."],
 agresivo:["Lo tendrás, y a cambio quiero que me lo devuelvas en pista.","Hecho, pero esto es un préstamo: quiero ver el interés."]},
niega:{
 ahorrador:["Eso no puedo concederlo: no entra en el presupuesto.","Lo siento, pero la caja no da para eso."],
 leal:["Me duele decirte que no, pero ahora mismo no puedo.","Lo voy a intentar, pero no te lo prometo todavía."],
 impaciente:["No hay tiempo para eso. Lo dejamos como está.","Eso no. Siguiente."],
 agresivo:["Eso no. Primero demuéstrame lo que vales.","No está sobre la mesa. Gánatelo."]},
gracias:["Te lo agradezco, jefe. Me da confianza.","Perfecto. Con eso me siento mejor y voy a responder.","Muy bien. Era lo que necesitaba oír."],
molesto:["Entendido, aunque no me deja contento.","Lo acepto, pero que conste que lo veo diferente.","Está bien, pero espero que se revise más adelante."],

/* Cierre de la charla (el jefe), por tono */
cierre:{
 bien:["Cerramos con buen pie: lo hablado queda en acta y confío en ti.","Me quedo tranquilo. Seguimos juntos y vamos carrera a carrera.","Buena reunión. Quiero que salgas con la cabeza despejada."],
 neutro:["Queda dicho lo que hay que hacer. Lo veremos en pista.","Cada uno sabe lo que se espera. Revisamos tras las próximas carreras.","Lo dejamos aquí. Los hechos hablarán por todos."],
 mal:["No ha sido fácil. Ahora hablarán los resultados, no las palabras.","Terminamos con las posturas claras, aunque no con todo resuelto.","Esto no queda solucionado hoy. Lo seguimos en la próxima ronda."]},
despide:{
 bien:["Gracias, jefe. Nos vemos en pista.","Te respondo en pista. Gracias por la confianza."],
 neutro:["De acuerdo. Hablamos en la próxima.","Entendido. Lo veremos en pista."],
 mal:["Está bien. Ya veremos qué pasa en pista.","Lo asumo, aunque no comparta todo. Hasta pronto."]},

/* ===== Negociación de contrato ===== */
abre:{
 ahorrador:["Vamos a los números: ofrezco {s} por {y}. Es mi punto de partida.","He mirado cada euro y puedo poner {s} durante {y}."],
 leal:["own|Quiero que sigamos creciendo juntos: te propongo {s} por {y}.","!own|Quiero que crezcamos juntos desde ya: te propongo {s} por {y}.","own|En esta casa cuidamos a los nuestros. Mi oferta es {s} y {y}.","!own|Aquí cuidamos a los nuestros y quiero que seas uno de ellos: {s} y {y}."],
 impaciente:["Mi oferta: {s}, {y}. Quiero cerrar rápido.","Sin vueltas: {s} por {y}. ¿Qué me decís?"],
 agresivo:["Te quiero en mi coche y voy fuerte: {s} por {y}.","Nadie te va a apretar como nosotros. {s}, {y}, y arrancamos."]},
pitch:[
 "Vengo a ofrecerle a {pn}. Rinde, y su valor estimado ronda los {v}. Por eso pedimos {d}.",
 "ecmAlto|{pn} llega con un ECM de {ecm}. Es el momento de moverlo, y {d} es una cifra razonable.",
 "sobreCoche|{pn} saca {pos} puestos por encima de su coche. Con un coche como el tuyo, sería otra cosa. Pedimos {d}."],
pideAg:[
 "Mi representado no baja de {d} al año.//No bajo de {d} al año.",
 "El mercado habla solo: pedimos {d}.//El mercado habla solo: pido {d}.",
 "Con sus números, {d} es lo justo.//Con mis números, {d} es lo justo.",
 "Podemos hablar, pero la cifra es {d}.//Podemos hablar, pero la cifra es {d}.",
 "Para firmar hoy necesitamos acercarnos a {d}.//Para firmar hoy necesito acercarme a {d}."],
/* Argumentos (palancas). b = jefe defendiendo precio; a = agente pidiendo más. */
palanca:{
 ecm:{a:["ecmAlto|Con un ECM de {ecm} no es un piloto cualquiera: es de los mejores del paddock.//ecmAlto|Con un ECM de {ecm} no soy un piloto cualquiera: soy de los mejores del paddock.","ecmAlto|Su ECM de {ecm} habla por sí solo.//ecmAlto|Mi ECM de {ecm} habla por sí solo."],
  b:["ecmBajo|Un ECM de {ecm} no justifica más de lo que ofrezco.","ecmBajo|Con un ECM de {ecm} no puedo ponerme a pagar como si fuera una estrella."]},
 coche:{a:["sobreCoche|Rinde {pos} puestos por encima de lo que da su coche; esa diferencia es mérito suyo.//sobreCoche|Rindo {pos} puestos por encima de lo que da mi coche; esa diferencia es mérito mío."],
  b:["bajoCoche|Rindes {pos} puestos por debajo de tu coche. No puedo pagar eso como si fuera una estrella.","cocheFuerte|Este coche tiene {car} puntos, de un máximo de {mx}. Se compite en serio y se gana bien."]},
 mercado:{a:["valorAlto|Su valor estimado ronda los {v} y hoy cobra {sal}. Pedimos algo acorde.//valorAlto|Mi valor estimado ronda los {v} y hoy cobro {sal}. Pido algo acorde.","Los números del mercado dicen {v}; pedimos algo cercano.//Los números del mercado dicen {v}; pido algo cercano."],
  b:["sueldoAlto|Su valor estimado es {v} y ya cobra {sal}. Mi oferta es justa.","Su valor estimado es {v}; mi oferta se mueve dentro de ese marco."]},
 tope:{b:["topeJusto|Mi tope de nómina es {top} y ya cuento con el resto de la plantilla. No hay más margen.","Tengo un tope de {top}. No puedo estirarlo sin romper el resto del plan."],a:[]},
 fans:{a:["fans|{fan} ha preguntado por él. No vamos a ir a ciegas.//fans|{fan} ha preguntado por mí. No voy a ir a ciegas.","fans|Hay equipos interesados, como {fan}. Queremos seguir aquí, pero a un precio razonable.//fans|Hay equipos interesados, como {fan}. Quiero seguir aquí, pero a un precio razonable."],
  b:["fans|Si {fan} paga más, es su dinero. Yo pago por lo que veo en pista."]},
 salida:{a:["salida|La cláusula de salida está activa por la posición del equipo. Eso tiene un precio.//salida|Mi cláusula de salida está activa por la posición del equipo. Eso tiene un precio.","salida|Con esta clasificación podemos salir por cláusula. Hay que tenerlo en cuenta.//salida|Con esta clasificación puedo salir por cláusula. Hay que tenerlo en cuenta."],b:[]},
 clau:{a:[],b:["bajoClau|La cláusula de ECM no se cumple: {clau}. Eso baja la oferta.","hasClau&!bajoClau|Respeto lo pactado en la cláusula: {clau}. Dentro de eso me muevo."]},
 compa:{a:["mejorCompa|Supera a su compañero {cmp} en la media de la temporada.//mejorCompa|Supero a mi compañero {cmp} en la media de la temporada."],
  b:["peorCompa|Tu compañero {cmp} te supera en la media; no puedo ponerte por encima de él."]},
 rot:{a:["!own&rot|Su rotura posterior a T8 es de {rot}: quien lo quiera tendrá que contar con eso.//!own&rot|Mi rotura posterior a T8 es de {rot}: quien me quiera tendrá que contar con eso."],b:[]}},
recibe:{
 lejos:["Estamos lejos, no lo voy a negar.","Esa cifra me queda bastante por encima de lo que contemplo.","Entiendo la postura, pero así no llegamos."],
 cerca:["Estamos cerca. Se nota el ánimo de ambos lados.","Me acerco, porque veo que hay voluntad.","Vamos bien encaminados."]},
sube:{
 ahorrador:["Rasco un poco más: {s} por {y}. No me pidas milagros.","Con la calculadora en la mano, llego a {s} y {y}."],
 leal:["Por ti hago el esfuerzo: {s}, con {y}.","own|No quiero perderte: {s} por {y}.","!own|Quiero verte en mi coche: {s} por {y}."],
 impaciente:["Venga, {s} por {y} y firmamos.","Se acaba el reloj: {s}, {y}."],
 agresivo:["Subo la apuesta: {s} por {y}.","Iguala eso quien pueda: {s}, {y}."]},
firme:{
 ahorrador:["Esta es mi cifra final: {s} por {y}. Más no hay.","No tengo más margen. {s} y {y}."],
 leal:["Lo siento, es mi máximo: {s} y {y}. Me gustaría mucho que funcionara.","He llegado a mi límite: {s}, {y}."],
 impaciente:["Última oferta: {s}, {y}. O sí o no.","Es mi techo. {s} y {y}."],
 agresivo:["Es mi última palabra: {s} por {y}. Tú decides.","No subo más: {s}, {y}. Quien te quiera más, que lo diga."]},
firme2:{
 ahorrador:["Ya te lo dije: sigo en {s}. La calculadora no miente.","No me muevo de {s}; el presupuesto no da más."],
 leal:["Sigo en {s}. Ojalá pudiera más, de verdad.","Mi postura no cambia: {s}. Lo hago con todo el cariño."],
 impaciente:["Sigo en {s}. No voy a repetirlo.","{s} y punto: decidid."],
 agresivo:["{s}. Sigo ahí y no me voy a mover.","Ya conoces mi cifra: {s}. Piénsalo bien."]},
contra:["Si no es esa cifra, podemos acercarnos a {d}.//Si no es esa cifra, me puedo acercar a {d}.","Podemos bajar un poco: {d}.//Puedo bajar un poco: {d}.","Hacemos un esfuerzo y lo dejamos en {d}.//Hago un esfuerzo y lo dejo en {d}.","Mi representado cede algo: {d} es lo mínimo.//Cedo algo: {d} es lo mínimo."],
piloto:{
 own:["Quiero quedarme, jefe. Pero también sentirme valorado.","Aquí estoy a gusto, lo que no quiero es que me tomen por descontado.","Mi intención es seguir, pero el proyecto tiene que ser serio."],
 ext:["Me atrae el proyecto, pero tengo que pensar bien lo que dejo atrás.","Me gusta lo que oigo. Quiero ver qué hay detrás de los números.","Sería un cambio importante; necesito sentirme valorado desde el primer día."],
 moPos:["Siento que me escuchan, y se agradece.","Me habéis tratado bien y eso cuenta."],
 moNeg:["No voy a mentir: no me siento escuchado últimamente.","Me gustaría que el trato cambiara."]},
si:["Trato hecho: {s} por {y}.","Aceptamos {s} y {y}. Que preparen los papeles.","Hay acuerdo: {s}, {y}."],
okCordial:{
 jefe:["Perfecto. Queda cerrado: {s} por {y}. Mis abogados preparan el papeleo.","own|Empieza una nueva etapa juntos: {s} por {y}. Gracias a los dos.","!own|Bienvenido a {eq}: {s} por {y}. Gracias a los dos."],
 pil:["Gracias, jefe. Voy a darlo todo con este coche.","Contento de cerrarlo. Vamos a por todo."]},
okDura:{
 jefe:["Cerrado entonces: {s} por {y}. No ha sido fácil, pero firmamos.","Está hecho: {s}, {y}. Esperaba otro tono, pero acepto."],
 pil:["Firmo, aunque esperaba algo más. Lo compensaré en pista.","Lo acepto. Que conste que fue un acuerdo muy ajustado."]},
tiempo:{
 jefe:["Os doy hasta la próxima ronda: la oferta de {s} por {y} sigue en pie si lo pensáis.","Pensadlo con calma. Mi propuesta es {s} por {y}; no la retiro todavía."],
 ag:["Gracias por la oferta. Necesitamos unas horas para decidir; no la descartamos.//Gracias por la oferta. Necesito unas horas para decidir; no la descarto.","Lo consultamos con {pn} y respondemos pronto. Estamos más cerca de lo que parece.//Lo pienso con calma y respondo pronto. Estoy más cerca de lo que parece."]},
rompe:{
 ahorrador:["No me salen las cuentas. Lo dejamos aquí.","Ese gasto no entra en mi presupuesto."],
 leal:["Me duele, pero hoy no puede ser. La puerta sigue abierta.","Es una pena, de verdad. Ojalá más adelante."],
 impaciente:["Se acabó el tiempo. No hay trato.","Siguiente asunto."],
 agresivo:["Tú te lo pierdes.","No ruego a nadie. Hemos terminado."]},
rompeAg:["Entonces no hay acuerdo. Quedamos a la espera de otras ofertas.//Entonces no hay acuerdo. Escucharé otras ofertas.","Lamentamos no llegar a un punto común. Gracias por el tiempo.//Lamento no llegar a un punto común. Gracias por el tiempo."],
interv:{
 gracias:{jefe:["Se agradece el tono; así da gusto negociar."],pil:["Gracias a ti; hablando se entiende la gente."]},
 mal:{jefe:["No me gusta ese tono."],pil:["Así me obligáis a escuchar otras ofertas."]},
 bono:{ok:["Un bono por objetivos puedo estudiarlo: lo ligo a resultados y bajo la parte fija."],no:["Con bonos no juego: es el fijo o nada."]},
 clausula:["Sobre las cláusulas, esto es lo que hay: {clau}//Sobre mis cláusulas, esto es lo que hay: {clau}"],
 ultima:["Entiendo que es mi última palabra; no me presiones más y decide."],
 mas:["Entendido, miro si puedo mejorar."],
 menos:["Escucho: un reajuste a la baja es posible, si cerramos hoy.//Escucho: puedo ajustar a la baja, si cerramos hoy."],
 ofertas:["Con otras mesas abiertas, no vamos a cerrar a ciegas.//Con otras mesas abiertas, no voy a cerrar a ciegas."],
 pregunta:["Buena pregunta. Lo tengo presente en lo que ofrezco."]}
};
