---
title: "¿Lucky Patcher es un virus? Le abrí el código para averiguarlo"
pubDatetime: 2026-12-30T09:00:00-00:00
description: "De niño lo pasábamos por Zapya y lo del virus era palabrería. Años después analicé su código: un troyano que no aparece, una comprobación vacía y una puerta que puede quedar abierta."
tags:
  - malware
  - android
  - ingeniería-inversa
featured: false
draft: false
timezone: "America/Havana"
---

Si tuviste un Android hace años, seguramente te dijeron dos cosas sobre Lucky Patcher: que con él conseguías todo gratis en los juegos y que era un virus.

La primera la probé de niño. La segunda se me quedó pendiente. Así que descargué la versión 12.10.19, le abrí el código y me puse a leer. Vamos por partes.

## 1. Qué es Lucky Patcher

Es una aplicación de Android que **modifica otras aplicaciones** y, en algunos casos, el propio sistema. Se usa para quitar anuncios, simular compras dentro de los juegos y saltarse comprobaciones de licencia.

Muchas apps se hacen una pregunta muy sencilla: "¿este usuario pagó?". Lucky Patcher trabaja para que la respuesta sea siempre sí. No hay compra real, y quien hizo la app no cobra nada.

## 2. Breve historia: el APK que llegaba por Zapya

Cuando tenía 12 años, en Cuba, no teníamos internet. Las apps pasaban de un teléfono a otro por Zapya, y así me llegó Lucky Patcher.

Lo usábamos en Zombie Tsunami para comprar todos los trajes y poderes. También recuerdo un Terraria que me pedía licencia: lo parcheé y dejó de pedirla. Con Minecraft PE hice lo mismo.

¿Que era un virus? Palabrería. Éramos niños y tampoco teníamos cómo comprobarlo.

Hoy lo miro de otra manera. Era como aceptar una pastilla sin caja ni prospecto porque a otro le había quitado el dolor. Quizá era justo lo que decía ser. El problema es que **nadie podía saberlo**.

![Un APK pasa de un teléfono a otro hasta llegar al mío; el primero de la cadena está a oscuras](../../assets/images/blog/lucky-patcher/cadena-zapya.svg)

En seguridad, ese recorrido se llama **cadena de distribución**. Si no puedes comprobar el origen de un archivo, confías a la vez en todos los que lo tocaron antes que tú.

## 3. Qué se sabe hasta ahora

La app se atribuye a un desarrollador conocido como ChelpuS, cuya identidad real no es pública en las fuentes consultadas. [No está en Google Play](https://www.clubic.com/en/download-sheet428064-lucky-patcher.html): se instala con un APK, el archivo de instalación de Android.

El problema que aprovecha tampoco es nuevo. Investigadores de Berkeley [probaron 295 aplicaciones](https://cs.cornell.edu/%7Etmagrino/papers/freemarket.pdf) con una herramienta propia y consiguieron simular compras en **174, casi el 59 %**. En 2016, [otro trabajo académico](https://international-symposium.org/amies_2016/proceedings_2016/Kannengiesser_Neutze_Baumgarten_Song_AmiEs_2016_Paper.pdf) señalaba Lucky Patcher como una de las herramientas de este tipo más usadas.

¿Y los antivirus? La mayoría no lo detectó. En VirusTotal, que reúne los resultados de decenas de motores, solo unos pocos vieron algo:

![VirusTotal muestra 7 de 67 detecciones, con etiquetas como PUA, riskware y tool](../../assets/images/blog/lucky-patcher/virustotal-motores.png)

[Siete de 67 motores](https://www.virustotal.com/gui/file/5cbf5d8e8642de23de839f2a467cd755aff9557f73a92978978393839f8f9e49) marcaron la versión 12.10.19. El titular habla de un archivo malicioso, pero las etiquetas cuentan otra cosa: *riskware*, *tool* o PUA, es decir, software de riesgo, herramienta o programa no deseado. **Ninguno de los siete lo clasifica como troyano.**

## 4. Cómo funciona

Imagina un edificio con un portero. Antes de dejarte pasar, llama a la central y pregunta: "¿esta persona pagó?". Hay tres formas de colarse.

![Un portero vigila un edificio y consulta a la central: se puede cambiar al portero, imitar a la central o alterar las normas](../../assets/images/blog/lucky-patcher/tres-enganos.svg)

**Cambiar al portero.** Lucky Patcher busca en la app patrones de código conocidos y los reemplaza, de modo que, aunque no tengas licencia, la app te deje pasar. Es el caso de juegos que piden licencia, como aquel Terraria, aunque no consta qué método usaba esa versión.

**Suplantar a la central.** Cuando un juego consulta a Google Play por una compra, Lucky Patcher contesta en su lugar. El código muestra cómo fabrica el recibo: inventa un número de pedido que empieza por `GPA.` y marca la compra como completada. Es un recibo hecho en casa. Si la tienda no verifica el sello, cuela.

**Cambiar las normas del edificio.** Con *root*, que da control total del teléfono, puede modificar Android para que deje de comprobar las firmas de las apps. Aquí ya no engañas a un portero: retiras los controles para todo el que venga detrás, incluida gente que no conoces.

¿Y por qué a veces falla? Porque algunos juegos llevan la cuenta en su propio servidor. Puedes falsificar el recibo, pero no el libro de caja que está en otra oficina.

## 5. Por qué dicen que es un virus

Porque varios de sus comportamientos coinciden con los del malware. El análisis encontró estos:

| Lo que hace | Para entenderlo | Por qué importa |
| --- | --- | --- |
| Pide desactivar Play Protect | El técnico te pide apagar la alarma para trabajar | Sin alarma quedas expuesto a cualquiera, no solo a él |
| Puede instalarse con un nombre aparentemente aleatorio | Alguien cambia el letrero de su puerta | Cuesta más reconocerla |
| Lleva un `eula.doc` que en realidad es código | Una caja con la etiqueta de documentos y con herramientas dentro | Resta transparencia |
| Puede cambiar de servidor a distancia | El proveedor cambia de almacén sin avisarte | Confías en quien controle esa lista |
| Ofrece un Google Play modificado | Cambias al guardia por uno que no conoces | Google Play gestiona tus apps y tu cuenta |

Son motivos legítimos para desconfiar. En cambio, no aparecieron las señales que delatarían un ataque: envío oculto de datos personales, descargas a escondidas de otras apps o carga secreta de código. **Que no aparezcan en el código revisado no demuestra que no existan.**

### El troyano bancario que nadie ejecutó

El mismo informe de VirusTotal incluye un resultado mucho más alarmante:

![Zenbox clasifica el archivo como MALWARE BANKER TROJAN EVADER](../../assets/images/blog/lucky-patcher/zenbox-etiqueta.png)

`MALWARE BANKER TROJAN EVADER`. Con una etiqueta así, el caso parecería cerrado. Sin embargo, el informe completo de Zenbox, el sistema automático que la asignó, termina con esta línea:

> *Unable to instrument or execute APK, no dynamic information has been logged.*

**No había conseguido ejecutar la app.** Es como leer una crítica demoledora de un restaurante y descubrir, en la última línea, que el crítico solo miró la carta.

Aun así, la acusación merecía comprobarse. Una de las reglas sospechaba que la app dibujaba ventanas falsas para robar datos de tarjetas. En el código hay dos ventanas que se muestran sobre otras apps, pero son avisos con texto y botones, **sin ningún campo donde escribir**.

Nada en el código revisado respalda la etiqueta de troyano bancario. Pero así puede nacer un rumor: alguien comparte el titular y nadie abre el informe.

## 6. La puerta que sí queda abierta

El hallazgo más importante no fue un ladrón escondido, sino una cerradura sin pestillo.

Piensa en dos personas que se escriben cartas. En medio, alguien las abre, cambia una línea y vuelve a cerrar el sobre:

![Ana le escribe a Beto que se ven a las 5; un intruso en medio cambia la hora a las 8](../../assets/images/blog/lucky-patcher/mitm-clasico.svg)

Es un **ataque de intermediario**, o MITM (*man-in-the-middle*). En internet nos protegemos con HTTPS: el servidor enseña un certificado, que funciona como su carné de identidad, y la app comprueba que sea auténtico.

Lucky Patcher prueba primero una dirección HTTP, que ni siquiera pide el carné. Y cuando usa HTTPS, la función encargada de revisarlo es esta:

```java
public void checkServerTrusted(X509Certificate[] certificados, String tipo) {
}
```

No falta código: **está vacía**. Es un guardia que pide el carné, no lo mira y te deja pasar.

### El paquete que pesa lo correcto

Queda un segundo control. Cuando descarga su actualización, la app comprueba que el tamaño coincida. En ese proceso no se observó ninguna comprobación de la firma, es decir, de quién hizo el archivo.

![Una balanza equilibrada con dos paquetes: pesan lo mismo, pero uno tiene el precinto roto](../../assets/images/blog/lucky-patcher/peso-precinto.svg)

Es como recibir un paquete, comprobar que pesa lo que decía la etiqueta y no fijarse en que el precinto está roto.

### Leo y el Wi-Fi de la cafetería

Juntemos las piezas. **La historia es ficticia y el ataque no se ha reproducido**, pero cada paso se apoya en el código analizado.

Leo usa Lucky Patcher y apagó Play Protect, como le sugirió la app. Se sienta en una cafetería y se conecta al Wi-Fi gratuito, sin saber que lo controla una atacante.

![Leo pregunta si hay versión nueva; la atacante, en medio, responde con otro archivo en lugar del servidor real](../../assets/images/blog/lucky-patcher/mitm.svg)

1. La app pregunta si hay una versión nueva.
2. La atacante contesta antes que el servidor: "sí, toma esta".
3. Leo ve el aviso dentro de una app en la que confía y acepta.
4. El archivo pesa lo esperado, así que pasa el control.
5. Si Leo completa la instalación, tendrá una app elegida por ella. Y la alarma está apagada.

¿Hasta dónde llegaría? Sin *root*, Android mantendría a esa app limitada a sus permisos. Si Leo le concediera *root*, podría controlar casi todo el teléfono.

La cadena se corta con gestos sencillos: no actualizar desde un Wi-Fi público, no apagar Play Protect y no dar *root* a una app que no conoces. Al desarrollador le tocaría revisar el certificado y comprobar la firma antes de instalar.

## 7. Entonces, ¿es un virus?

**El análisis no encontró pruebas de que Lucky Patcher 12.10.19 sea un virus ni un troyano.** Eso tampoco la convierte en una app segura.

La palabra que mejor la describe es ***riskware***: un programa que puede ponerte en riesgo aunque no se haya creado para atacarte. Como un cerrajero que, para abrirte la puerta, le quita el pestillo y se marcha. No te robó nada. Pero esta noche duermes con la puerta abierta.

Yo no la instalaría en el teléfono donde tengo el banco, las fotos y las cuentas. Si ya la usaste:

- Desinstálala y reinstala desde la tienda oficial las apps que modificaste.
- Vuelve a activar Play Protect.
- Si cambiaste partes de Android, valora restaurar el sistema.

Y detrás de cada compra simulada hay alguien que hizo un juego y no la cobró. A los 12 años no se me ocurría pensarlo.

Entonces me decían "eso es un virus" y yo respondía que era palabrería. Ninguno tenía pruebas. Después de leer el código, mi respuesta es menos cómoda y mucho más interesante: **no encontré un ladrón escondido, pero sí una herramienta que puede dejar la puerta abierta.**

> **Alcance:** este es un análisis estático de la versión 12.10.19, descargada desde el enlace oficial de Lucky Patcher. El código se revisó con jadx, apktool, Ghidra y REA, sin ejecutar la app. Lo observado en ejecución procede de los informes de VirusTotal. En el fragmento de código se cambiaron los nombres de los parámetros para facilitar la lectura. SHA-256: `5cbf5d8e8642de23de839f2a467cd755aff9557f73a92978978393839f8f9e49`
