// Cada unidad: items "italiano=español" separados por |, una nota de gramática y mini diálogos
// [lo que dice el cliente, respuesta buena, mala, mala].
const unit = (id, icon, name, tip, items, talk = []) =>
  ({ id, icon, name, tip, talk, items: items.trim().split(/\s*\|\s*/).map(p => p.split("=")) });

export const UNITS = [
unit("saludos", "👋", "Saludar y despedirse",
"Buongiorno se usa hasta media tarde; luego, buonasera. Ciao solo con gente de confianza: a un cliente, mejor buongiorno y arrivederci.",
`Ciao=Hola / adiós (informal)|Salve=Hola (neutro)|Buongiorno=Buenos días|Buonasera=Buenas tardes|Buonanotte=Buenas noches (al acostarse)|Arrivederci=Adiós (formal)|A presto=Hasta pronto|A domani=Hasta mañana|A dopo=Hasta luego|Buona giornata=Que tenga un buen día|Buona serata=Que tenga una buena tarde|Benvenuto=Bienvenido|Come sta?=¿Cómo está usted?|Come stai?=¿Cómo estás?|Bene, grazie=Bien, gracias|Non c'è male=No está mal|E Lei?=¿Y usted?|Mi chiamo Laura=Me llamo Laura|Come si chiama?=¿Cómo se llama usted?|Piacere=Encantado|Il piacere è mio=El gusto es mío|Buon fine settimana=Buen fin de semana|Buon viaggio=Buen viaje|Buone vacanze=Felices vacaciones|Ci vediamo=Nos vemos`,
[["Buongiorno!", "Buongiorno, benvenuto!", "Buonanotte!", "Arrivederci!"], ["Arrivederci, grazie!", "Arrivederci, buona giornata!", "Benvenuto!", "Come si chiama?"]]),

unit("cortesia", "🙏", "Cortesía y sobrevivir",
"Para tratar de usted se usa Lei y el verbo en tercera persona: Lei parla spagnolo? Prego sirve para «de nada», «adelante» y «¿qué desea?».",
`Per favore=Por favor|Per piacere=Por favor (coloquial)|Grazie=Gracias|Grazie mille=Muchas gracias|Prego=De nada / adelante|Di niente=No es nada|Scusi=Perdone (usted)|Scusa=Perdona (tú)|Mi scusi tanto=Disculpe, de verdad|Mi dispiace=Lo siento|Permesso=Con permiso|Sì=Sí|No=No|Va bene=Vale|D'accordo=De acuerdo|Certo=Claro|Forse=Quizás|Non capisco=No entiendo|Non lo so=No lo sé|Può ripetere, per favore?=¿Puede repetir, por favor?|Parli più piano, per favore=Hable más despacio, por favor|Come si dice in italiano?=¿Cómo se dice en italiano?|Che cosa significa?=¿Qué significa?|Parlo un po' di italiano=Hablo un poco de italiano|Sto imparando l'italiano=Estoy aprendiendo italiano|Parla inglese?=¿Habla usted inglés?|Con piacere=Con mucho gusto`,
[["Grazie mille!", "Prego!", "Scusi!", "Permesso!"], ["Lei parla italiano?", "Un po', sto imparando.", "Sì, buonanotte.", "Di niente."]]),

unit("numeros", "🔢", "Números",
"Venti, trenta… pierden la vocal antes de uno y otto: ventuno, ventotto. Tre lleva acento al final: ventitré.",
`zero=cero|uno=uno|due=dos|tre=tres|quattro=cuatro|cinque=cinco|sei=seis|sette=siete|otto=ocho|nove=nueve|dieci=diez|undici=once|dodici=doce|tredici=trece|quattordici=catorce|quindici=quince|sedici=dieciséis|diciassette=diecisiete|diciotto=dieciocho|diciannove=diecinueve|venti=veinte|trenta=treinta|quaranta=cuarenta|cinquanta=cincuenta|sessanta=sesenta|settanta=setenta|ottanta=ochenta|novanta=noventa|cento=cien|mille=mil`),

unit("pago", "💶", "Precios y cobrar",
"Euro no cambia en plural: un euro, dieci euro. Los céntimos son centesimi: due euro e cinquanta.",
`Quanto costa?=¿Cuánto cuesta?|Quanto viene?=¿A cuánto sale?|Costa dieci euro=Cuesta diez euros|In tutto sono venti euro=En total son veinte euros|il prezzo=el precio|la cassa=la caja|in contanti=en efectivo|con la carta=con tarjeta|il bancomat=la tarjeta de débito / el cajero|lo scontrino=el tique|la ricevuta=el recibo|il resto=el cambio (vuelta)|la moneta=el suelto|la banconota=el billete|il centesimo=el céntimo|lo sconto=el descuento|l'offerta=la oferta|troppo caro=demasiado caro|a buon mercato=barato|gratis=gratis|Ha moneta?=¿Tiene suelto?|Ecco il resto=Aquí tiene el cambio|Ecco a Lei=Aquí tiene|Può inserire il PIN=Puede meter el PIN|Può avvicinare la carta=Puede acercar la tarjeta|La carta non funziona=La tarjeta no funciona|Contanti o carta?=¿Efectivo o tarjeta?|Tre per due=Tres por dos|Paga tutto insieme?=¿Lo paga todo junto?`,
[["Quanto costa questa?", "Costa cinque euro.", "Sono le cinque.", "In contanti."], ["Posso pagare con la carta?", "Certo, può avvicinare la carta.", "Sì, è fatto a mano.", "No, è a destra."]]),

unit("recuerdos", "🧲", "Recuerdos",
"Il para masculino (il portachiavi), la para femenino (la tazza), l' ante vocal, y lo ante z o s+consonante (lo specchio).",
`la calamita=el imán|il portachiavi=el llavero|la cartolina=la postal|la maglietta=la camiseta|il grembiule=el delantal|la tazza=la taza|il quaderno=el cuaderno|il regalo=el regalo|il ricordo=el recuerdo|il francobollo=el sello|la statuetta=la figurita|il segnalibro=el marcapáginas|la penna=el bolígrafo|la matita=el lápiz|la palla di vetro=la bola de nieve|il piatto=el plato|il quadro=el cuadro|la stampa=la lámina|la candela=la vela|il ventaglio=el abanico|la maschera=la máscara|il burattino=la marioneta|lo specchio=el espejo|il bicchierino=el vasito de chupito|la guida=la guía|la mappa=el mapa|il gioiello=la joya|il sacchetto=la bolsita`,
[["Avete delle calamite?", "Sì, sono qui.", "Sì, sono le tre.", "No, grazie."], ["Cerco un regalo per mia madre.", "Che ne dice di questa tazza?", "La cassa è chiusa.", "Buon viaggio!"]]),

unit("colores", "🎨", "Colores y formas",
"Los adjetivos concuerdan: rosso, rossa, rossi, rosse. Blu, rosa y viola no cambian nunca.",
`il colore=el color|rosso=rojo|blu=azul|azzurro=celeste|verde=verde|nero=negro|bianco=blanco|giallo=amarillo|marrone=marrón|grigio=gris|rosa=rosa|viola=morado|arancione=naranja|beige=beis|dorato=dorado|argentato=plateado|chiaro=claro|scuro=oscuro|a righe=de rayas|a fiori=de flores|a quadri=de cuadros|in tinta unita=liso|rotondo=redondo|quadrato=cuadrado|la forma=la forma|Che colore preferisce?=¿Qué color prefiere?|Lo abbiamo anche in blu=Lo tenemos también en azul`,
[["C'è anche in rosso?", "Sì, ecco quella rossa.", "Sì, in contanti.", "No, è a sinistra."]]),

unit("tallas", "📏", "Tallas y materiales",
"Di indica el material (di legno, di vetro) e in también (in pelle). Più + adjetivo: più grande.",
`la taglia=la talla|la misura=la medida|piccolo=pequeño|medio=mediano|grande=grande|più grande=más grande|più piccolo=más pequeño|troppo stretto=demasiado estrecho|troppo largo=demasiado ancho|lungo=largo|corto=corto|pesante=pesado|leggero=ligero|la pelle=la piel|la pelle vera=la piel auténtica|il cuoio=el cuero curtido|il legno=la madera|il vetro=el vidrio|la ceramica=la cerámica|il cotone=el algodón|la lana=la lana|la seta=la seda|il metallo=el metal|la carta fiorentina=el papel florentino|la plastica=el plástico|fatto a mano=hecho a mano|fatto in Italia=hecho en Italia|Che taglia porta?=¿Qué talla usa?`,
[["È troppo stretta.", "Le porto una taglia più grande.", "Le porto il resto.", "È fatta a mano."], ["È vera pelle?", "Sì, è cuoio italiano.", "Sì, è molto lontano.", "Porto la media."]]),

unit("ropa", "👜", "Ropa y cuero",
"Ojo con los plurales: la borsa → le borse, il portafoglio → i portafogli, la cintura → le cinture.",
`la borsa=el bolso|la borsa di pelle=el bolso de piel|lo zaino=la mochila|il portafoglio=la cartera|la cintura=el cinturón|la giacca=la chaqueta|il cappotto=el abrigo|i guanti=los guantes|la sciarpa=la bufanda|il foulard=el pañuelo de cuello|il cappello=el sombrero|il berretto=la gorra|la cravatta=la corbata|gli occhiali da sole=las gafas de sol|l'ombrello=el paraguas|i pantaloni=los pantalones|la gonna=la falda|il vestito=el vestido|la camicia=la camisa|la felpa=la sudadera|i calzini=los calcetines|le scarpe=los zapatos|i sandali=las sandalias|l'orologio=el reloj|la collana=el collar|l'anello=el anillo|gli orecchini=los pendientes|il braccialetto=la pulsera`,
[["Vorrei vedere quella borsa.", "Certo, ecco a Lei.", "Certo, sono le due.", "Mi chiamo Laura."]]),

unit("atender", "🛍️", "Atender al cliente",
"Posso + infinitivo ofrece ayuda: Posso aiutarla? La -la final se refiere a usted, sea hombre o mujer.",
`Posso aiutarla?=¿Puedo ayudarle?|Mi dica=Dígame|Desidera?=¿Qué desea?|Che cosa cerca?=¿Qué busca?|Sto solo guardando=Solo estoy mirando|Faccia con comodo=Tómese su tiempo|Un attimo, per favore=Un momento, por favor|Arrivo subito=Voy enseguida|Controllo subito=Lo compruebo ahora|Vado a vedere in magazzino=Voy a mirar en el almacén|Mi segua, per favore=Sígame, por favor|È qui a destra=Está aquí a la derecha|Può provarlo=Puede probárselo|Il camerino è in fondo=El probador está al fondo|Vorrei questo=Quisiera este|Posso vederlo?=¿Puedo verlo?|Altro?=¿Algo más?|Basta così=Nada más|È tutto=Eso es todo|Lo prendo=Me lo llevo|Ci penso un attimo=Me lo pienso un momento|Vuole un sacchetto?=¿Quiere una bolsa?|È per un regalo?=¿Es para regalo?|Le faccio un pacchetto?=¿Se lo envuelvo?|Mi dispiace, è finito=Lo siento, está agotado|Arriva la prossima settimana=Llega la semana que viene|Torni a trovarci=Vuelva a visitarnos`,
[["Posso guardare?", "Certo, faccia con comodo.", "Certo, ecco il resto.", "Sono di Madrid."], ["Questa è per un regalo.", "Le faccio un pacchetto?", "Può inserire il PIN.", "Che ore sono?"]]),

unit("vender", "⭐", "Recomendar y vender",
"Questo es «este» (cerca) y quello «aquel» (lejos). Ante nombre, quello cambia como el artículo: quel quadro, quella tazza.",
`Questo è molto richiesto=Este se pide mucho|È il più venduto=Es el más vendido|È fatto a Firenze=Está hecho en Florencia|È un prodotto artigianale=Es un producto artesanal|Le consiglio questo=Le recomiendo este|Le sta molto bene=Le queda muy bien|È un'ottima scelta=Es una elección estupenda|La qualità è molto buona=La calidad es muy buena|Dura tanti anni=Dura muchos años|È un pezzo unico=Es una pieza única|Che ne dice di questo?=¿Qué le parece este?|Preferisce questo o quello?=¿Prefiere este o aquel?|Abbiamo tanti modelli=Tenemos muchos modelos|È l'ultimo rimasto=Es el último que queda|Sono appena arrivati=Acaban de llegar|Se ne prende due, c'è lo sconto=Si se lleva dos, hay descuento|Le posso fare un piccolo sconto=Puedo hacerle un pequeño descuento|Il prezzo è fisso=El precio es fijo|Possiamo inciderci il nome=Podemos grabarle el nombre|È facile da portare in valigia=Es fácil de llevar en la maleta|È molto fragile=Es muy frágil|Lo incarto bene=Lo envuelvo bien|questo=este|quello=aquel|il modello=el modelo|la scelta=la elección`,
[["Mi fa uno sconto?", "Se ne prende due, c'è lo sconto.", "Sì, è molto fragile.", "Sono appena le tre."]]),

unit("tiempo", "🕒", "Días y horas",
"Para la hora: Sono le tre; pero È l'una, È mezzogiorno. Los días van en minúscula.",
`lunedì=lunes|martedì=martes|mercoledì=miércoles|giovedì=jueves|venerdì=viernes|sabato=sábado|domenica=domingo|oggi=hoy|domani=mañana|ieri=ayer|adesso=ahora|più tardi=más tarde|presto=pronto / temprano|tardi=tarde|la mattina=la mañana|il pomeriggio=la tarde|la sera=la noche (temprana)|la notte=la noche|la settimana=la semana|il mese=el mes|Che ore sono?=¿Qué hora es?|Sono le tre e mezza=Son las tres y media|A che ora aprite?=¿A qué hora abren?|Apriamo alle nove=Abrimos a las nueve|Chiudiamo alle otto=Cerramos a las ocho|Siamo aperti tutti i giorni=Abrimos todos los días|la pausa pranzo=la pausa para comer|sempre=siempre|mai=nunca`,
[["A che ora chiudete?", "Chiudiamo alle otto.", "Chiudiamo lontano.", "Siamo in tre."]]),

unit("camino", "🧭", "Indicar el camino",
"Para dar indicaciones con usted: vada (vaya), giri (gire), continui (siga), attraversi (cruce).",
`Dov'è il Duomo?=¿Dónde está el Duomo?|sempre dritto=todo recto|a destra=a la derecha|a sinistra=a la izquierda|vicino=cerca|lontano=lejos|qui=aquí|lì=ahí|in fondo=al fondo|accanto a=al lado de|di fronte a=enfrente de|dietro=detrás|davanti=delante|la piazza=la plaza|il ponte=el puente|la via=la calle|l'angolo=la esquina|il semaforo=el semáforo|le strisce pedonali=el paso de cebra|il bagno=el baño|a cinque minuti a piedi=a cinco minutos a pie|Vada sempre dritto=Siga todo recto|Giri a destra=Gire a la derecha|Attraversi il ponte=Cruce el puente|la prima a sinistra=la primera a la izquierda|Si è perso?=¿Se ha perdido?|Come si arriva alla stazione?=¿Cómo se llega a la estación?`,
[["Scusi, dov'è il bagno?", "In fondo a destra.", "In contanti.", "Alle nove."], ["Il Ponte Vecchio è lontano?", "No, a cinque minuti a piedi.", "No, costa poco.", "Sì, è di pelle."]]),

unit("florencia", "🏛️", "Florencia",
"Con las preposiciones el artículo se funde: a + il = al, a + la = alla, di + il = del, in + la = nella.",
`Firenze=Florencia|il centro storico=el casco antiguo|il Duomo=la catedral|la cupola=la cúpula|il campanile=el campanario|il battistero=el baptisterio|la chiesa=la iglesia|il museo=el museo|la galleria=la galería|il palazzo=el palacio|la torre=la torre|il giardino=el jardín|il mercato=el mercado|la fontana=la fuente|la statua=la estatua|il fiume=el río|la collina=la colina|il panorama=las vistas|il biglietto=la entrada / el billete|la fila=la cola|la prenotazione=la reserva|la visita guidata=la visita guiada|l'ufficio turistico=la oficina de turismo|il quartiere=el barrio|la bancarella=el puesto callejero|la bottega=el taller / la tiendecita|Da qui si vede la cupola=Desde aquí se ve la cúpula`,
[["Dove si comprano i biglietti?", "In biglietteria, accanto al museo.", "Costano di pelle.", "Sono le sette."]]),

unit("turistas", "🌍", "Turistas",
"Di + ciudad (sono di Siviglia), da para «desde» (vengo da lontano). Las nacionalidades van en minúscula.",
`il turista=el turista|lo straniero=el extranjero|Di dov'è?=¿De dónde es usted?|Sono spagnolo=Soy español|Vengo dalla Spagna=Vengo de España|la Spagna=España|l'Italia=Italia|la Francia=Francia|la Germania=Alemania|l'Inghilterra=Inglaterra|gli Stati Uniti=Estados Unidos|la Cina=China|il Giappone=Japón|italiano=italiano|francese=francés|tedesco=alemán|inglese=inglés|americano=estadounidense|cinese=chino|giapponese=japonés|la famiglia=la familia|i bambini=los niños|gli amici=los amigos|la coppia=la pareja|il gruppo=el grupo|È la prima volta a Firenze?=¿Es la primera vez en Florencia?|Quanto tempo resta?=¿Cuánto tiempo se queda?|Le piace la città?=¿Le gusta la ciudad?`,
[["Di dove sei?", "Sono spagnolo.", "Sono le sei.", "Sono venti euro."]]),

unit("problemas", "⚠️", "Problemas y devoluciones",
"Vorrei (quisiera) suena mucho más amable que voglio. Deve + infinitivo: tiene que.",
`il problema=el problema|Vorrei cambiarlo=Quisiera cambiarlo|Vorrei restituirlo=Quisiera devolverlo|È rotto=Está roto|È macchiato=Está manchado|Non funziona=No funciona|Manca un pezzo=Falta una pieza|Ha lo scontrino?=¿Tiene el tique?|Senza scontrino non posso=Sin tique no puedo|Il rimborso=el reembolso|il cambio=el cambio / canje|la garanzia=la garantía|il difetto=el defecto|il reclamo=la reclamación|Chiamo il responsabile=Llamo al encargado|Ha ragione=Tiene razón|Stia tranquillo=Esté tranquilo|Troviamo una soluzione=Buscamos una solución|Ho fretta=Tengo prisa|Sto aspettando da tanto=Llevo mucho esperando|Mi dispiace per l'attesa=Perdón por la espera|Ha sbagliato il resto=Me ha dado mal el cambio|Ricontrolliamo insieme=Lo revisamos juntos|Aiuto!=¡Socorro!|Al ladro!=¡Al ladrón!|la polizia=la policía|Ho perso il portafoglio=He perdido la cartera`,
[["Questa tazza è rotta!", "Mi dispiace, la cambiamo subito.", "Che bello, grazie!", "Ha fretta?"], ["Vorrei un rimborso.", "Ha lo scontrino?", "Vuole un sacchetto?", "Di dov'è?"]]),

unit("trabajo", "🧑‍💼", "En el trabajo",
"Devo (tengo que), posso (puedo), voglio (quiero) van seguidos de infinitivo: devo chiudere la cassa.",
`il lavoro=el trabajo|il tirocinio=las prácticas|il negozio=la tienda|la vetrina=el escaparate|lo scaffale=la estantería|il bancone=el mostrador|il magazzino=el almacén|la scatola=la caja de cartón|la merce=la mercancía|il cliente=el cliente|il capo=el jefe|il collega=el compañero|il turno=el turno|l'orario=el horario|lo stipendio=el sueldo|il giorno libero=el día libre|la consegna=la entrega|il fornitore=el proveedor|Che cosa devo fare?=¿Qué tengo que hacer?|Mi può aiutare?=¿Me puede ayudar?|Ho finito=He terminado|Posso fare una pausa?=¿Puedo hacer una pausa?|Metto a posto gli scaffali=Ordeno las estanterías|Chiudo la cassa=Cierro la caja|Arrivo in ritardo=Llego tarde|Non mi sento bene=No me encuentro bien|È il mio primo giorno=Es mi primer día`,
[["Puoi mettere a posto gli scaffali?", "Certo, subito.", "Costa dieci euro.", "Buon viaggio!"]]),

unit("verbos", "🏃", "Verbos imprescindibles",
"Presente regular: -are → parlo, parli, parla; -ere → vendo, vendi, vende; -ire → apro, apri, apre.",
`essere=ser / estar|avere=tener|fare=hacer|andare=ir|venire=venir|stare=estar / quedarse|potere=poder|volere=querer|dovere=deber|sapere=saber|conoscere=conocer|dire=decir|dare=dar|vedere=ver|guardare=mirar|sentire=oír / sentir|parlare=hablar|capire=entender|prendere=coger / tomar|mettere=poner|portare=llevar / traer|comprare=comprar|vendere=vender|pagare=pagar|aprire=abrir|chiudere=cerrar|cercare=buscar|trovare=encontrar|aspettare=esperar`),

unit("verbos2", "💬", "Verbos en frases",
"Essere: sono, sei, è, siamo, siete, sono. Avere: ho, hai, ha, abbiamo, avete, hanno (la h no suena).",
`Ho una domanda=Tengo una pregunta|Sono stanco=Estoy cansado|Abbiamo finito=Hemos terminado|Faccio il commesso=Trabajo de dependiente|Vado a casa=Me voy a casa|Vengo domani=Vengo mañana|Sto bene=Estoy bien|Posso entrare?=¿Puedo entrar?|Voglio imparare=Quiero aprender|Devo andare=Tengo que irme|Non so dove sia=No sé dónde está|Conosco la città=Conozco la ciudad|Le dico il prezzo=Le digo el precio|Mi dà il resto?=¿Me da el cambio?|Ti vedo dopo=Te veo luego|Mi senti?=¿Me oyes?|Capisci tutto?=¿Lo entiendes todo?|Prendo il treno=Cojo el tren|Metto la merce in vetrina=Pongo la mercancía en el escaparate|Porto la scatola=Llevo la caja|Compriamo un regalo=Compramos un regalo|Vendiamo prodotti artigianali=Vendemos productos artesanales|Apro il negozio=Abro la tienda|Cerco le chiavi=Busco las llaves|Ho trovato il prezzo=He encontrado el precio|Aspetto un cliente=Espero a un cliente|Mi piace molto=Me gusta mucho`),

unit("adjetivos", "✨", "Describir",
"Molto delante de adjetivo no cambia (molto bella); delante de nombre sí (molte cose).",
`bello=bonito|brutto=feo|buono=bueno|cattivo=malo|nuovo=nuevo|vecchio=viejo|antico=antiguo|moderno=moderno|caro=caro|economico=económico|facile=fácil|difficile=difícil|veloce=rápido|lento=lento|caldo=caliente|freddo=frío|pieno=lleno|vuoto=vacío|aperto=abierto|chiuso=cerrado|pulito=limpio|sporco=sucio|gentile=amable|simpatico=simpático|felice=feliz|stanco=cansado|occupato=ocupado|libero=libre`),

unit("comida", "🍝", "Bar y comida",
"Vorrei + artículo partitivo: vorrei dell'acqua, vorrei un po' di pane. El café en la barra es más barato.",
`il bar=la cafetería|il caffè=el café|il cappuccino=el capuchino|il cornetto=el cruasán|la colazione=el desayuno|il pranzo=la comida|la cena=la cena|il panino=el bocadillo|l'acqua naturale=el agua sin gas|l'acqua frizzante=el agua con gas|il vino=el vino|la birra=la cerveza|il succo=el zumo|il gelato=el helado|la pizza al taglio=la pizza por porciones|il pane=el pan|il formaggio=el queso|il prosciutto=el jamón|il burro=la mantequilla|l'aceto=el vinagre|l'olio=el aceite|il sale=la sal|il conto=la cuenta|il coperto=el cubierto (suplemento)|la mancia=la propina|Vorrei un caffè=Quisiera un café|Ho fame=Tengo hambre|Ho sete=Tengo sed|Era buonissimo=Estaba buenísimo`,
[["Desidera?", "Vorrei un caffè, per favore.", "Vorrei il resto, è rotto.", "Sono di Roma."]]),

unit("casa", "🏠", "Piso y alojamiento",
"C'è (hay, singular) y ci sono (hay, plural): c'è una finestra, ci sono due letti.",
`la casa=la casa|l'appartamento=el piso|la stanza=la habitación|la camera da letto=el dormitorio|la cucina=la cocina|il salotto=el salón|il letto=la cama|l'armadio=el armario|il tavolo=la mesa|la sedia=la silla|la finestra=la ventana|la porta=la puerta|le chiavi=las llaves|la doccia=la ducha|l'asciugamano=la toalla|la lavatrice=la lavadora|il frigorifero=el frigorífico|il riscaldamento=la calefacción|l'affitto=el alquiler|le bollette=las facturas|il coinquilino=el compañero de piso|il padrone di casa=el casero|al primo piano=en el primer piso|l'ascensore=el ascensor|le scale=las escaleras|C'è il wifi?=¿Hay wifi?|Quant'è l'affitto?=¿Cuánto es el alquiler?`),

unit("transporte", "🚌", "Moverse",
"In con el medio (in treno, in autobus), pero a piedi. El billete de bus se valida al subir.",
`il treno=el tren|l'autobus=el autobús|il tram=el tranvía|la fermata=la parada|la stazione=la estación|il binario=el andén / la vía|l'aeroporto=el aeropuerto|il volo=el vuelo|il taxi=el taxi|la bicicletta=la bicicleta|il monopattino=el patinete|la macchina=el coche|a piedi=a pie|il biglietto di andata e ritorno=el billete de ida y vuelta|l'abbonamento=el abono|timbrare il biglietto=validar el billete|il ritardo=el retraso|lo sciopero=la huelga|salire=subir|scendere=bajar|partire=salir (de viaje)|arrivare=llegar|la partenza=la salida|l'arrivo=la llegada|la valigia=la maleta|Questo autobus va in centro?=¿Este autobús va al centro?|Qual è la prossima fermata?=¿Cuál es la próxima parada?`),

unit("salud", "🩺", "Salud y vida diaria",
"Mi fa male + singular, mi fanno male + plural: mi fa male la testa, mi fanno male i piedi.",
`la farmacia=la farmacia|il medico=el médico|l'ospedale=el hospital|la medicina=la medicina|la ricetta=la receta|la febbre=la fiebre|il raffreddore=el resfriado|la tosse=la tos|la testa=la cabeza|la gola=la garganta|la pancia=la barriga|la schiena=la espalda|i piedi=los pies|la mano=la mano|Mi fa male la testa=Me duele la cabeza|Sono allergico=Soy alérgico|Ho bisogno di aiuto=Necesito ayuda|il supermercato=el supermercado|la banca=el banco|la posta=correos|la scheda SIM=la tarjeta SIM|il telefono=el teléfono|il caricabatterie=el cargador|il documento=el documento de identidad|la tessera sanitaria=la tarjeta sanitaria|il codice fiscale=el número fiscal|Dove posso fare la spesa?=¿Dónde puedo hacer la compra?`),

unit("falsos", "🎭", "Falsos amigos y expresiones",
"Parecen español pero no: salire es subir, guardare es mirar, burro es mantequilla, squisito es riquísimo.",
`largo=ancho|la carta=el papel / la tarjeta|squisito=riquísimo|il gambero=la gamba (marisco)|la gamba=la pierna|la seggiola=la silla (coloquial)|esperto=experto|il cartello=el letrero|la mensa=el comedor|imbarazzata=avergonzada|la camera=la habitación|il topo=el ratón|il mantello=la capa|subito=enseguida|Dai!=¡Venga!|Magari!=¡Ojalá!|Boh=Ni idea|Figurati!=¡No hay de qué!|In bocca al lupo=Mucha suerte|Crepi!=¡Gracias! (respuesta a la suerte)|Che figata!=¡Qué pasada!|Non vedo l'ora=Tengo muchas ganas|Ci sta=Tiene sentido / me apunto|Meno male=Menos mal|Che peccato=Qué pena|Mi raccomando=Te lo pido / no te olvides|Tutto a posto?=¿Todo bien?`,
[["In bocca al lupo!", "Crepi!", "Prego!", "Salute, bocca!"]]),

unit("preguntas", "❓", "Hacer preguntas",
"En italiano la pregunta suele ser igual que la frase afirmativa: cambia la entonación. Las palabras clave: chi, che cosa, dove, quando, perché, come, quanto.",
`chi=quién|che cosa=qué|dove=dónde|quando=cuándo|perché=por qué / porque|come=cómo|quanto=cuánto|quale=cuál|Da dove viene?=¿De dónde viene usted?|Dove si trova?=¿Dónde se encuentra?|Quando arriva?=¿Cuándo llega?|Perché no?=¿Por qué no?|Come va?=¿Qué tal va?|Chi è il responsabile?=¿Quién es el encargado?|Quale vuole?=¿Cuál quiere?|Quanti ne vuole?=¿Cuántos quiere?|C'è un bagno qui?=¿Hay un baño aquí?|Mi sa dire l'ora?=¿Me puede decir la hora?|Avete questo modello?=¿Tienen este modelo?|Si può pagare qui?=¿Se puede pagar aquí?`,
[["Quanti ne vuole?", "Ne prendo due, grazie.", "Sono le due.", "Al secondo piano."], ["Da dove viene?", "Vengo dalla Spagna.", "Vengo alle otto.", "Costa dieci euro."]]),

unit("personas", "👨‍👩‍👧", "Personas y familia",
"Con familiares en singular no se pone artículo: mia madre, tuo fratello. En plural sí: i miei genitori.",
`la madre=la madre|il padre=el padre|i genitori=los padres|il fratello=el hermano|la sorella=la hermana|il figlio=el hijo|la figlia=la hija|i nonni=los abuelos|lo zio=el tío|il cugino=el primo|il marito=el marido|la moglie=la esposa|il fidanzato=el novio|la fidanzata=la novia|il ragazzo=el chico|la ragazza=la chica|la signora=la señora|il signore=el señor|l'amica=la amiga|mia madre=mi madre|È per mio padre=Es para mi padre|Siamo in quattro=Somos cuatro|Quanti anni ha?=¿Cuántos años tiene?|Ho vent'anni=Tengo veinte años`,
[["È per sua figlia?", "Sì, ha sei anni.", "Sì, sono le sei.", "No, è a destra."]]),

unit("meteo", "🌦️", "El tiempo que hace",
"Para el tiempo se usa fare: fa caldo, fa freddo, fa bel tempo. Llover es piovere: piove, sta piovendo.",
`Che tempo fa?=¿Qué tiempo hace?|Fa caldo=Hace calor|Fa freddo=Hace frío|Fa bel tempo=Hace buen tiempo|Fa brutto tempo=Hace mal tiempo|Piove=Llueve|Nevica=Nieva|C'è il sole=Hace sol|C'è vento=Hace viento|la pioggia=la lluvia|la neve=la nieve|il temporale=la tormenta|la nuvola=la nube|la nebbia=la niebla|la primavera=la primavera|l'estate=el verano|l'autunno=el otoño|l'inverno=el invierno|Sta per piovere=Está a punto de llover|Che afa!=¡Qué bochorno!|Le serve un ombrello?=¿Necesita un paraguas?|la temperatura=la temperatura`,
[["Che pioggia!", "Vuole un ombrello?", "Vuole un gelato?", "Buona notte!"]]),

unit("pasado", "⏪", "Contar lo que pasó",
"El passato prossimo se forma como el perfecto: ho venduto. Los verbos de movimiento usan essere y concuerdan: sono andata, siamo arrivati.",
`Ho venduto=He vendido|Ho comprato=He comprado|Ho pagato=He pagado|Sono andato=He ido|Sono arrivata=He llegado (mujer)|Ho visto il Duomo=He visto la catedral|Ho dimenticato=Se me ha olvidado|Ho lasciato qui la borsa=He dejado aquí el bolso|Ha già pagato?=¿Ya ha pagado?|Non ho ancora finito=Todavía no he terminado|Sono appena tornato=Acabo de volver|Ieri ho lavorato=Ayer trabajé|La settimana scorsa=la semana pasada|un'ora fa=hace una hora|già=ya|ancora=todavía|appena=apenas / recién|È successo qualcosa?=¿Ha pasado algo?|Mi è caduto=Se me ha caído|Si è rotto=Se ha roto`,
[["Ha già pagato?", "Sì, con la carta.", "Sì, domani.", "No, fa freddo."]]),

unit("futuro", "⏩", "Planes y futuro",
"Para planes cercanos basta el presente: domani lavoro. El futuro: parlerò, parlerai, parlerà.",
`Domani lavoro=Mañana trabajo|Ci vediamo stasera=Nos vemos esta noche|Stasera esco=Esta noche salgo|La prossima settimana=la semana que viene|il mese prossimo=el mes que viene|tra poco=dentro de poco|tra un'ora=dentro de una hora|dopodomani=pasado mañana|Arriverà domani=Llegará mañana|Torno subito=Vuelvo enseguida|Ti chiamo dopo=Te llamo luego|Vorrei visitare Roma=Me gustaría visitar Roma|Andiamo a mangiare?=¿Vamos a comer?|Che fai stasera?=¿Qué haces esta noche?|Sarò in negozio=Estaré en la tienda|Vedremo=Ya veremos|Ci penso io=Yo me encargo|Non vedo l'ora di tornare=Tengo muchas ganas de volver|il progetto=el proyecto|l'appuntamento=la cita`),

unit("conectores", "🔗", "Hablar seguido",
"Estas palabras unen frases y hacen que suenes natural: allora, quindi, però, comunque.",
`e=y|ma=pero|però=sin embargo|allora=entonces / bueno|quindi=por lo tanto|comunque=de todas formas|anche=también|neanche=tampoco|invece=en cambio|mentre=mientras|se=si|oppure=o bien|infatti=de hecho|insomma=en resumen|cioè=o sea|prima=antes|poi=luego|alla fine=al final|per esempio=por ejemplo|secondo me=en mi opinión|a dire il vero=a decir verdad|dipende=depende|senz'altro=sin duda|più o meno=más o menos`),

unit("opiniones", "💭", "Gustos y opiniones",
"Mi piace + singular, mi piacciono + plural: mi piace la borsa, mi piacciono le borse.",
`Mi piace=Me gusta|Mi piacciono queste=Me gustan estas|Non mi piace=No me gusta|Che bello!=¡Qué bonito!|Che carino!=¡Qué mono!|Preferisco questo=Prefiero este|Mi sembra caro=Me parece caro|Secondo Lei?=¿Según usted?|Sono indeciso=Estoy indeciso|Ha gusto=Tiene buen gusto|È elegante=Es elegante|È troppo vistoso=Es demasiado llamativo|Fa per me=Es para mí|Non fa per me=No va conmigo|Mi ha convinto=Me ha convencido|Penso di sì=Creo que sí|Penso di no=Creo que no|Hai ragione=Tienes razón|Sono d'accordo=Estoy de acuerdo|Magari un'altra volta=Quizá otra vez`,
[["Le piace questa sciarpa?", "Sì, è molto elegante.", "Sì, piove.", "Siamo in due."]]),

unit("telefono", "📱", "Teléfono y mensajes",
"Al teléfono se contesta Pronto? y para pedir que te repitan: Può ripetere? Non si sente bene.",
`Pronto?=¿Diga?|Chi parla?=¿Quién habla?|Sono Iker del negozio=Soy Iker, de la tienda|Un momento, glielo passo=Un momento, se lo paso|Non si sente bene=No se oye bien|Richiamo più tardi=Vuelvo a llamar más tarde|Ha sbagliato numero=Se ha equivocado de número|il numero=el número|il messaggio=el mensaje|Mandami la posizione=Mándame la ubicación|Ti mando una foto=Te mando una foto|Sono in ritardo, scusa=Llego tarde, perdona|Arrivo tra dieci minuti=Llego en diez minutos|Il telefono è scarico=El móvil no tiene batería|C'è campo?=¿Hay cobertura?|la chiamata=la llamada|lasciare un messaggio=dejar un mensaje|l'indirizzo=la dirección`,
[["Pronto, chi parla?", "Sono Iker del negozio.", "Sono le nove.", "In contanti."]]),
];

// Unidades que cuentan para «preparado para la tienda»
export const SHOP_IDS = ["saludos", "cortesia", "numeros", "pago", "recuerdos", "colores", "tallas", "ropa", "atender", "vender", "preguntas", "opiniones", "tiempo", "camino", "problemas", "trabajo"];
