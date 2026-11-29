
/* ===== Cuentas en la nube (Firebase Auth + Firestore) ===== */
(function () {
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyBghHhmx3T1WDlfBiKbBDj0qesxBbA1tqU",
    authDomain: "pole-position-6cf71.firebaseapp.com",
    projectId: "pole-position-6cf71",
    appId: "1:707495282058:web:45046ba725bd7494bab473",
  };
  const V = "10.12.2", CDN = "https://www.gstatic.com/firebasejs/" + V + "/firebase-";
  const READY = FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== "PEGA_AQUI";
  const KEYS = ["pp_tro", "pp_hof", "pp_ownhof"];
  const CATS = ["f4", "f3", "f2", "f1", "fe"], PT = "pp_play";
  const ROLES = {};
  const rolOf = (d) => { const o = d || {}, r = o.role || ""; return r === "admin" && o.verified === true ? "admin verified" : r; };
  let auth, db, U = null, tm = null, busy = false, skipWipe = false, myRole = "", lastSig = "";
  const play = () => +localStorage.getItem(PT) || 0;
  const fmtT = (s) => { s = Math.floor(s || 0); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? h + " h " + (m < 10 ? "0" : "") + m + " min" : m ? m + " min" : s ? "menos de 1 min" : "—"; };
  const fmtS = (s) => { s = Math.floor(s || 0); const h = Math.floor(s / 3600); return h ? h + " h" : s >= 60 ? Math.floor(s / 60) + " m" : s ? "<1 m" : "—"; };
  const catN = (s) => { try { return SERIES[s].n.replace("Fórmula ", "F"); } catch (e) { return s.toUpperCase(); } };
  const catC = (s) => { try { return SERIES[s].col || "#888"; } catch (e) { return "#888"; } };
  const trN = (x, s) => { const q = x && x.tr && x.tr[s]; return q ? (q.d || 0) + (q.c || 0) : 0; };
  const tro = (x) => CATS.reduce((a, s) => a + trN(x, s), 0);
  const IMG_V = "data:image/png;base64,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", IMG_M = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAABICAYAAABx2P7CAAA07UlEQVR42u29ebBkWVof9vt959wlM99Sr7uqepuZnmFmGoYe8IgZsRmYaWaDAYxA7rYlkAkHki0kJBmF5AgrJFWVQkY4QMgOcGCCsAjJcsiqMmAbDPQsdA3LsM3AeNQNGjFbz9LdtS/vvcy8y/l+/uPezJfvvcxX1dXdiAj6RGS8F7nce+453/mW37cB/ZDAs2cRBFACdQqmU7BTp2BS/96yV/+9g++v/N2qax68Dm5xTy2//qkD17nl/Jdfm3f8whHPiwNzPPD+qrVc9v6p/rqnbmePbvP59l1nxf6feoHrc/YsggTi5fHy+JMwKIEk9PQvbG6N1sq/ZyG8EeA2pYnDHVKUlFkMhGCQgvofihhDECwQAAyKKSUAEACSDAQjjK0Eg1IikCAQZACNMApS66ltAWZG5WDMCbjAFkgu9wjBaZZgAUbeFNSk1G5SyAAFC4GSJRAV3OXukUQg4bAAOAhjIyWnYIAiSAOjAw7AiaTkQA0oM4ZCBEhzwN2TO8GWxkxgaZBESMkbEoIQYGZGSw5A8gzuDYEWhJFhAIIip0qaOtwpFUYE0grBGhITpTaACBCtm58JVE3RJY8AHJBowQVYJ72SKzlABpIlSAMgkjXcW0AETDRzCQSVU8rcE7p1ZUsLycHWwCx5IqGagIHsrguo30MH6B35mNFAASZXPzUYwEhSMDakNSmlSHkASZp9Jo70Qxtf8dwlCYw4BwOQNjYH32tZ+ZYQRz8k6DipgvAsicHILUkbBDNApYPJjBchr10MZnRJJcGtDIouOKlAsqW4DSgBGiawNOAYwAzScyAuQGxFlYSOERy6EElcJbArYCRgE0AGAAR23PGc0SpAMacKgCPBM4KtS8fMrICrEXENROwWhtck7IIyADDS+0MCAHThZCAG3Y7KADQirwKoBUwhNCCcRA1XBLhJYsMlSpwaUQlqabZrwo4LOakNEQWkANFBOIHGgUqizCBKwbutzGDMCGQU1p1wUklOkajkaMy0K2jS0ZwDojs0COSGgAH6dw1KFG7KOIHQQnDQDFLoWU6iuCFoU9DQzOCuxoyX6brhAAI4JH1EcYMGSpwQ2HUwEahBkVIGY3BHpqQBg4LEllQFcExhm+SUQO7Emhy5hXC5rXa/pbm5/TcB/AOcg8UZK3ToNZHZH7TN5M96O/4mMnxBsMwAJPhQQui4EkAyufEV3TqIyUWAseMqJhAJUAYY4N4AartTaVky0EC40jEAr5LkBDOYZYQCREl+ElILIhAsu42k07AD6d4ERYiBRgIoIUnSRGDT7QHXacgJtgCmAE5IqEAFwAoHTHIT1JCsIAwTGdFxOFAqUnIYUUmQjG13LQcchaDCyMwB0Cw50EJIgHd8EQQJCRYgBRAJUiJRu6sluebkqJ9vgtSQbNQ9f0mgFBwgKoo7IsYGUsAAgokyCTWhuhULEgXIAEDJvREwBUEDCTJIyEmYpEShdoIEBzTkreiAGrjuI9G6iww2IFiCMMi9ZygtxIrBWjhiJ+bcqW4tu/0z65Q7te5eASCIHMAA8leD4WPZYP2D7XTnIQDAo9CcAOFoZLhXbfuVzXT8MzCcC9mwCB4aqW083WzkkBJlmSyEjaywOk1rcIIJstaaMYAhhuC6WE88DkwcN1NPxjRI1Gh9wPEOkCyktr2ZD8OAzmkCAGal0cBpLbKeEFayiJWrLFGP85CjaVtZy2xszTSPZQl4PhBbmdrK27quc46rmwBC2FrLslAkhnYja+qdq9OkkgruIYTNbAJgs2ianWbiXtM5BVVCntM5AbONIqunHot+bt6MfLARkupd361lkR7bfh2asJExynKEVrvX5MbkGd0aWQibWWMpQwZl1Xbb1Fa3sjYf5EVGGxDAVFTy7SYXWzlkRRlCG/MaFRjbcX1lXKccvrWxFnebteEgyti6jb1tsrxqtA2pXJPXYwcABpEBTMoLcw9lXkpOKadQTzg1EQDkVBHpXllKFpI1O1bTY2ARA7OIHIiprdXQgUmnU2WlwQoqmjdtW5fttNltts2akcWNIrNYmIU2Zy1Oq6bt6GqqIh+oBd8VsvKvJPlIUAYAOA3sEaBclF2V/DjNPnTy7dc/Cdw8Qn2crHh/fMRvDn42PeJ61ZLvHPzujRX3uXb1+c97cew8j9/c6WfP9zc7S+Z11Jrv3mKNVo3pHXy2u3C/ZaPCZ39542fWy/COAE4Sg/UE2OlEHTtlK6omGINx2JvN4QVBEv8BXy8ULvjjmN+qOf5JmPudzmHJc5kElmoLdVp3DXIHAE6fBqmzCHwM6cr5E/8sHxzL23byuraZ/NCJt115QoKR8JfBgpfHnY4ZyvLs46OTg9HWj4dy/VPN+OrmXd9w4fskmC0YIQEAyNCALwOFL48XmRATJWFEaEPOdvZ+xKMdHBGYRXWWfLK6nsyUxJfHLRYW4B6gA3AP3uk+A2anWX+qAecwIgkHWYFuAHDuHLhnhMBBIkiKItOt2GqPH956PAq9lGJcAs+dgz36Es5FAnEaxMM9LT0F4TREQgRWOpa4guh6VxRxrv/lo3Dy+ROoTsHmc3qpxqPQ6dPA6f557/QyG+tNVnmMknYJngCARx+F4rl+EUimDsUGZUcTYD+R9Hz1gJfkZD3Pudyhp8gPcbAzHYc7fwrhga9CKHdgN4H08KNo5iRxFnb+KfA84GfO7BF+P2cdWCPrP/PnsaZ/bPr5mTOAziLc6SHe3o1FPrCpEZ8FcPIQDOPuZOAErQIsbsxF8Jn94oaAbrxv/e42Fu+UvJDosCCCmUUMPaUgx9QogwVB+Bh58TdfbCKci77zKC6lrUdClm/AZbRgQI2UAEIRDLQQ2pSAGPX5ra+/cP52uQvPdJzp00+gXGs3vgwWXh9C9hpm+SsAblwHw5+BR0iGY0wbsvGN3wxT/UYqJR8Anr3pPtqfIev/5l2hItV0WHWbudrrdFyC9OnG8SHy0icXCPGW3IaELp+/9w1meDNTig5VyZGiKQeMCAAYqLYtHIoGNqAZCDewbb1NlIy0HDBYjAkAOqeCA+7JXZU8fc6jf357cuNZvqfDxiTw9Glw8VDdauRWJyqbSqgQwvx38dFeB4RUOnCBYIrC5lKxQeDJs8h9cOzHY8zdQtiB/AGBIyOSAzWFunNhsSW4mVL1D66cv+dvkxfOvphW9elT4BnCr/zqyR8uhutfbwx/1DkgQAGIrgYUoc7zGzs3wcNXP4ifvOutF378qLksfnb1V+/9PpD/KfOiDlnehhDgYIAUSOxCqERUBlQCRoCOdUTEjc5PDpiQO3wDRA2x6qaJICr3tvny4P5dV38t+yza5l+Sl3598QCsmtuVD97/tTEv/ifL8s9LmgahilBrwKaArc5xwpZQ23npQAAbcmUk2yDUgCYgr5FwkoULbQQT4CKUy1G6p7sAPzHI1i9e+7X0m001eZy8/msAdPYswmOP3Z70cbMUoAQgl6uY4YBxQdhMKcWe1tpVOs32K09uOcNxy4qPqrrxte4cCCgSlNj5TlMvukKMZlmxcUGefuCZX7z3CeC5yy8GJ5xtwjPvXXtryAZvDbH4d2iuf3HdMBkBCQlErc4KIIlCtElWrn+irXbeCeDHsVo/MxJ+8b3rrw/l+v8Qi+EDIS8/6W09SfXki9tJ80opbUle9CrLnnQg2GuEwuIzau9PrzPWpG2bxYuw+NmsHE4tGzzszeQnr5zHz9q1S/+U34HrS9eqV5nM8DUhH3w+1buE11+SnBUJuRhJZrM5SX3wAhDBucRrJbQAEom7IFBQJOHze4oO0ixkRYi5sRhuSvo6i+XXXPlg+ZT5tR/deqT6zO0SoZqJK5aliHViT8WbE6AYMrjuBckkrYTwm/HNMgyHplS9YxQnbxpXWhQLIDsFyAWUJuxOw5MxH0zzweS/JvGPZyLmhUrgJ55AzLn2d7Ni+LFq++oja0V1f7/BoHFufna+a2FaB6AYfYjA9Z5YNFMpDhLftfP3PIIs/1+ycqNWqrarGxe/tczTukFoKXThLvspg/vt3KVHjHt/Y2AaRkv3hFB9WTsdQ8yuhmLz31p293/UMPz89V/z7yEvfmrVgZUrI3S9nY6/ZX3QnqjV89U+bOXQTbvnO7RX5IHPuPe5AHgrtDXQKqQYi8/Fwdrvh2L4ynoSf+7C+8f//T3vuPp/3o5ka7M8D+QGhTUy1bO7zQnQutCfTJACvVpJgJViGCoDbLIzhbct3YUw00sWV6puCIad18XBPY+HrPyW7fef/Cnw4sUXwgXPnkUgkS69f/Prs9HgS5OnzwTW91/fpdsKvMO6Iz0R8Icg75qxIh7U+Qi/+MHjX8FY/kg+2vpQM770rkyTN9YSdif0jrex43QvjIOjSVDvLRUgBKvuynXprYobv5ivbz1V7978px/+STzWc6tD6+VSIaGicTKu6E2aPRVWwriLgaAH92qlrgn2Bk8K9PGrrZq+uvby6WK49YcG++GLH1BGXvvXq1SG2ShRAkASsS3HvfO9WRATAZQTkKttVuGAyroDxm4DTd3+zjbFuPByAHlIZZpuvyrkw2kT8b3E3kLdiVX61FPQk2eRW1b+jVgMP9WOt7/CXZjd/+Ac2L8HMQAUATt/vjsw2g+z6Or7tjYjsx+Lw/Xfnm5f/Mro4/t3KyR13KW73osE0s8ZEGEkLIma1PACN9+T6umJrFi7/9VffPyv9YTHPQk8O1Q+dGkLZIbOpbr/eZe8Zvu0bK9WvTB/ZqJuqN2J3Hz8YDO+/HX56NjHsnz4T648Pnojz8B1ajU0N7WeNwuVpHxGXws6jAOOCQSmJsaVBNjCAbaQ/FZbQcCmNdRW4y8LIZ5gjH/xC0+sHUcnJXgHnINnzsDvObH5tbEYvM5TezOg2mwTxaOIWupjk/QaF+xtbzugs5zrmGQK4T+L+fB4qidfXNr0S8cVneiIdcklJcA7Kp6pfEe99n6jJSoIuzNt22M5m+3vtBiihfK7n/nFtRMz3WwfB3TAukBY5xEwt9RJUvVRtxJ08IXZZ/3f2feWWN4kYVVDD5quTbavfHk22vgwi7Xvv9XeDawL7+3kiIWZEWIzHFDJKwRsA0DIOVh5pWFJkg6p5W0ocwJhamNbj+8Lxdrdecq+5+Cpvm0wGJA+9IpBCMO/G7LhtJncfLsnzfWYIzELAQKnAKYzcTbX/x7tRIeF7OtiXj7VTra/ZlJL5PITLUF5Jg5yGIwAQyOGGgw1GBswNuz/dv+HBrRkRg5yWDRx2QbP14uOerLThGLw+WI4eqT3Glg31Z4DZvmY4BjEkYwgz8Qig5UZLM9geSZmce+VRzGP3WdFNvsryzMRKzw4JGxam+ecvhquL1gxPHn9fSe/iGcOH5TZmLSVyz1ZQEOzw0YIgRaiSzCaDp3606c7AhiGmINygWPj7YmaJJNPtzfLY/c9GYrhd3/27LWfBnDteeqCJOFXnqi/KxTDN3hqPpNZtTFtqNsXi2pIhZ74BYCnTnXXvfje9deHmG16aj5dZGkwmdKXXVeCihxMGD7NfPRUWYYRiExSIDgCNBSQ92IvoYsrSz3hX01Nk3u7/aVF3m5VNZbNnW0SXNNXZYPRRz3aNwA4O4fL+r8ScgGlhExYcpwFhGhAvv7vFMLn4YLAEkJphrigfjUUKodSB9uADmWpmd5vNn0N5EzOQ4e8U8EczXTn7bEYfbyK298O4J/NIuwPrluW6gZx1CRnwoKquGcFGwKlQlBol5yp06ehM2cAtHQEOp6HESEBWfTQjG+ux2J4tTx+1/eTV//R7VrEvU9VOotwLYTviOXwo9XOla8319zqvp1hVOzhh/k9H+5dWaEovgIWrrV1tTaMwGSZ5SkoRpD51sezWDzTVDsn27a5Cfhllxqj7chRIagTNQQFrFMoRCvIMAp5UZWb9/10O7707Xk2eW194AARYJsIMJ2U65VEmM4MJO0jMwfYA9aHV1DBRDC7Gcu1j9U7176M5E2BAaTonPSR2B0VgU0Xsk9TB9esZ/naMxxuPtnsXH5HQDNwHVpnqxtArF6Fcv2TFuKXz92Uy3DArHcAw7POdOiY2hyINos5gAmJibV+OPKw54C79TQO8iENob7dvSfBpqWCdh8Mg7XfzfLRtz77RPqXwI2nb2U9zeQSCb/w3q13lFl5Et5u59YcnzSUPQ+jwEUTUDzxBOIjj6CVFrR68cEQ4rhJu29I6TBPkaA8ioprn2Msnp1uX1z3pjq9fW3717/oMdzkLQ6STsGeeTPKvDj2dl+r/l4+3Pp4vd08SLbhIPuSoCwouKdNkVtX3jK4D5h8AdrDAZEa71XPxAWQcfavGZCgbaT6WKrHF7z100nNFXi7ExCqZOMEAMGHwaRAE2spMMIii9e2Fv9yLNffEkfHn2h3Lr4bye3gmnRE6WsA7mfI4pNnkfMx1AfhLQCIcSNHosxQyVM2Y2pxbmiQpmCVtVaFaO1h+ptFNcjYnRjHgQe/FRcM5qGZ7rwpK4aVN+P/ksQpCVx0963wwOjq+75oU8X4vw354PPV9pW3GiTj87RjxMpgg7etH54xwZIh3A/3BxoJy4SjaAjF6NP1+Ma91WT8XQ988/j3DgUsnF7GwOc+3jFw/ecvfABvDFn5V2CDCzFsP9C0++9GQmai3HOzwCbwJIAv9AERs/lGsN+DJeK3p4DaxW1YvHjyXRc/uHxRlkVTV58C8L5L5+2fh2xAhPJ3B3H81eMKzn2GK7yIMqq9YbTsnmOD48DkmWU0YUoRIRhg7SJOtAjDCEJwee7O4co9THQAJc1Geh6mBAnWNZWq3dczhJyx/M+f+79xDwidOnVkZE23ltn4u2Jerim1wzJrtlrn8zZk2GWvZZ+rF1IRZjoVcXcvioZawo/NxNZtSjIqNU8+8M3j35tFjPf6qXrf8cGXZqB3n5Rt0fjz8PRcyLIvdNjIUqsYUCJpYsi25lxgNl+ohCNbqgp13iAQyAhuANjVKdiHfxLZ7UQ1z75nxv/V22orZMUnbIWyRALJPYIsaYNjC9JyPxDtoYAYIBm4hyzY/MS6N+gAr2C0bNUmZqFwALnkpfR8GRAQ6NZMdzeywVrMN4//ZaIL91ltw/RrafhPQj56pp5cf1PT6GjY5YgZkLz+ysf7hBMu3ihk6nKg82UHq/Ow2FTSANQXest0aWTLKjfmo13YlaOa3HBP10Buc4ns1p4nohWgkNlg0Q3XWezBYLRVwWDqHQ2CjgHY4Rn4m7f2DsRRrzf/V2hJKO3ufgpKA1oY1s1SXjuLCilIBoZqJSOxqtoRtA0yUJx/bw7DuJRAVCQlu8WC0pxgcxQJdJmS+69DgE2i0O7ea2b/nvngPRd/6fh9q3DBmZV88b2b3xHzwevVNl+csTlZJy7R0W59HLzjHe0yuIABbrSiNxyWUO4MLJUk1ouQyPMduw1dUOdvPZJoZYCCO/PDnCfUEJqeC688jpIT6B0Lz3NcqcY7Lq8kVO6rN9sdcKFt2tUUsTOdJshJqVQXINER4KPzFfaELoEkpytbbUqCpGpAFY+yerOMMZIHyYKEoiVrJjsnYz66GQbhLy3DBWe435Nnkce8/L6Qjz7RTG480CZoGfwTYyR5dIysGSihmPmCDxwPueTLjt5CiHMCOMELHLlbC9FgXK5HCHQHQA4ADp2qFr0g/VdaddBOWg1ESyQbuN3RPO/ahCS1pG2vEk+9hZjZYoblkhFZRIGZd9pYNtd19yAKCwByCGyXRESfPo0Z//AuoboHQLUMJxOs2PiIZWufKjLhACe0aU2lZvwmmh23mP+lZx8fnTzEBU93RHLfya0/F8pB6W29m4dmo/X93E+CYiCy0fHfZMyuBRO0Yju8q1Bg508d9m5IaEiOAfkq24akCLWEty+EANMGE0nvS1kcjeITcqVmGdshMRGUViLxgig2dmf0B68hA5McEx3NqVsXQm5aeaeyoLo9Zurpp3dQPdZBIGQ4LqEA1bCtL6xyxSXfnlnAtsICVhYNhH86Do6dDVl2iEoFIMCtmew8GMtBFrPyb5DQTHkVOt/sh38SGZD/9ZiNUj258fXtAa+HBGVR9FBezorR+/vqAys3ldAugcFr341syYY2JKqjgPFer6L8yOTZW46NemQADeItVB04RF/2PXcvAbZ9yY/l3KnzkjRiKO5knoVtRYAR9HYZjWsPkXQQ3li2UgTbIGZmwYyasOfoOA3OpZnkJQ05HFHt6pD8vOz9wEdo2ykJ7toKMbtS++A3BgWpBfh7rgum3bto2cdjXn779Q+ceC1OQzoF63E/vfq1m98e8uFxpXots/p40x72+QqmbLD2W+4pA3kkZ7KjDBcqdBre8u90G6CW5Pa8AsUdU6AI28sn0RLPYX+QWkBu7tlc5zw9P0xlF1ux4qR0C+UiWncPdxQwEZ2geBQHJYm+tEiF+pZYnIuepL2AVFvwlJukFoY2ma/UAeupIskc6F1AqzbLwtV6fO2b88Ho03UKdZe/c1AX9NBObr46K9YueeBfJaE+yUZP/8LmFvPB9+WDtffXkxuvSQkHY9uUZ6LC4NNKfndTbf9ZgjtHLZaDmwICPr9UW4qgwlEccH5YXfGF0N+OUxQbQX7reA64xY4hnNsHyEIER/AlEFYPwwjM4NogdUdGSBoE90W8d+UkZ5GIh0fvwkXDmEnIPYWcZDPngLNkGEgXKNsloLwo7lolggf5RkBXrYqr7P8+xuhyU0+Op7r6NivWb4butO7TBaua8mb8MEOMjNm3XPjl4nV8DImE1tcGf8GyQdPWk2PDrL2rTXQeQuINxXBjJ01vvkmuu2Ecui8HZvt/IoXLr3qsr3/BRQPFTFJ2tEoGcylYeIEhWTs76ECHW0YSd0HNMTvM2UPclWtI0LTacrK+wFB9RwT42atOoOmiqldhZIKIvAuxarDKdqi2r+0Cgpk25obpacgWsKVdl5JED0elZRZzVL9ZdWa9Cxi8x8iAdnszz4efcuY1D4gMCQj0UI9vflEs1mrL135QTyDe+O37H4Lxb+b56EIzvfktVaN9UZYCFIOIMLziyTcM9YDBohy5tFJ7I0GKGDxxqrfY9uelBdwivKePue/A1Bdj3MpsFwS4WB++n3Vh7XGlK4o9XwcbgXccgU6QJAdHHTmKBsFaX+1Q8IbuchKK81Jx+zwhnVVRk6qPVKSqo9MsCUAdWrZJC6qb9MnUVJM4GP3GICf26YIE65ZCGt8fYvxMzMqvvKTjfz5V6Qcs5lspTb88t/bu+qDuJwA05MP1jzXTm6iq9Bl4rzsdocCBqgjY21ZtttiCthINB5RJvOuF0p0S1UFejFrhfuyxvZwkQ0wt0OXRLqhTg94Hs9zo78+cgBHFO9IB27LbK1+SpHZgK4ymI6XCWlkGArUT2wh7dGcz1w7MtgSOAErtUTBDBdfqeNJ+QoBwGVAL6WfbZhxiPvrstAnbS0QxgrlV45tvCOX6ZYP/I4BfnQ3WfzlNbz5Ut9oXcCBBRSYiDJ929xGV/j8L2ftB5KtExcLkKoj2R1+1BIaBN6Cu4QidR/1xl/CCsMC1tTUgWCBRLHMvkDPjhAli0/gywNpJYrvTI7kSpCNwx6VW4nqXJ04uNy9mRCApg2hZlmGV6sY8D2bmEqe2wPdsQT4NSW1Bnmdsb6y6UDWBrON/xVJxN4/RxzUJFZT+MDWTn2nryVeFcuMLWQQPJMewqilL44eCWYxZ8ZDFYseb6UYR26H7fvFBAq1bkw/Xf6uZbj+Y3P5nMv77fqH8aCMMDYjieLZVLvF11CAn3Kuoccg1BrGVeN34AhPhE8XOL5pLyy3vTqtX04VAeDl3xfV7kpIGEqdLfcGaS+BW0CULd4YEFrubWe+anK4QLD3bUwPjhLaE0HsjxB0jwLIsWOvJ/bAIFhNIE4xNWq3j+Ew/5Gq2viAnkkO7N1r9dJrueMzLcePZjRgOc0G5o57cPBmHx34lFqOsrba/aTLdH5U8s3yZjT7lbXqFUvP43W999v1mvgZg2tdjPkrnCiDc17ks1i91dZmP+rmcRJ3AF0SA29vbkORg59LjyoCCrsBwu2hlnJ4xDBrII+EwAE6gkvOOrHaNIBIJWsEBAZgRksZwTZCiHaa/mYZNd0CeUqaZ/XAatL3IBbUQp5AKBG6s4oDlcMbcV6K9kAsC1gFloF147Tuv3ZC3P5aaaRvLjQ/lGfd5K8gOF4yY3GcWdrytBpF1eTAIkgCaZCkr16601fZr5e1PdLmwINTF9y11S2k+swGFyd3x6mQJcRVdQfZbiSsZZ0k1dzrWAUEuaXrriDIZF5X7vf2aAh12eQQXCALWRN2RFXxzF1Sf039EzgmMFkGUYpsO0s3MCk5NqjogEMUiP55Hw8h9CmoXpMHiynCsKco+61XtKvdR6nwrJ0iOkvtEAu964MpPt83kRsjKNG3jjvEQLsiqdkxuXvrWenLzjVUN8JDl6wz52hVP7YOpnv7vxx+5+lvd3JtbeiZ6vLeQNOFbcCi2gwy5qEGnL2mpYdlph2wDwwsiQF3bEaEGvSjXSgbGntuFeJClMMSxpKGwAgfsFMBAckCkO/LctOMbLimtdDwIdBdEjACMlBpfrf6MdyDv6oHPdPVFGEbQdGZehSNYe7mnfNZLdV92wQKkpgCnMfQhQA+haibjf5Xq8Zdl5eZzMWBJYg6hVBu8PeS0MIKtYhOL0SfaameiNPnRPW5lO51I6n1Wy91GM7A0rfLTsSt4ziNgGCO01iKFF0KAKe8zC3FUKNUeFfZOT5xDV9Js7gvuY3J1hBSWM6PbHYngNSCBFAPWVumAc+hKUpNWSw/LZCCDuhJtdkgHNHaRMCCtr3C+Qgmc9pDIcgxLe7hFAjENDF1Bm1Owk1vX/3U73fkCY76TlC/VBffo5JDPF1mx9pR7O/BU/9yJd02e+chH+mrtyVtAhcTsiKAsEXu6zJLYL+vSLOgHP53BMKKCxBH9hQHR3kBdF4Eet1wJKYgEU1gweuYpFMGc5HielrmKBKnoOCK66RYwDMEocOsWQKKT8PxWd3F3EK0WVBjbi7ANA8iNUJvq1aU5ptNpR1w42mXlPYTQNm1HzG+D8S1oIPxEqsd5HGx8OITbS88nhSaFFMq1aVvtjqbTnR8TQHykh3HywkDmWJFGuedDQwKZa4bMap+b0mQcC71lp8NWMMGW1C7wwmCYrcGGGS0s1pZZ8eAuqG6bdDgYISWK9Fs5XwlUwJ3h5lbc0zlaXLcqKNVrAqspMPP1grTMBJ+nEpzex8XU9vhJHUJaWRmhyDkrXLPSPdOlb2kAKKqpU0+ALoBb6+Fnva2vh7ywRvmV5Vxw35MpmhjytcveVg95tfuvXvFN089B4Ju35ip47yohgCMiDjprc/DUuYWV6p/RO2U766pr6UC0dM8BpVzkOqkCL3AIGIA47sJK4JtABmEE258T3OvsA0lG8igYJgm6wcA74oCWO0m0NI5XRcN0eTkaq1PJVi59623RP2vDBbx2rgNasDFhlCvgCFS7qkURTmFpQOqcW4hTgN5aNu8JAYF8y7NjtdWPtdPxl+aD9cskjuSChJgUm1AMn2urnacru/4T0gGnGWHoMLOVSv1MaRaXn2YTEg6kbO7zNnWbGgiOYbY208nujLO4ddGFClwB8LoDAtdArAmpXbIw1p2UJQJ8ZoTM0izd70hlKNtpASH2VRiw2snEyUqjdK73hoaGBCBfZF57RcqTklwNyKL1bCUMAyu7KhJcgRWqw4acuipgWhZZXFRadQp219sun22rnd+hZa2juLEqiFSAFxkQi7WPIrWVt9U/f+ARXAb2uwK9Y9gJt9Lqu3ZDuw8/tmAFz63KUNNQwZC4RLMXAHnKJd0A7BgAnDjRJfEsMp5Z98vFqczeP38e4exZhFp8rYhS0o1gK3DA+eaCkR2dntvvRq7J5a68GTxCY0bacUm1BOLE7bVaOH8e4dQpWAV7Fcg1Q7o7BC2t+dVDyqXkmXlaqZrEtq0hbwnGeXzj/vqAIA01pFRmYeWJKfNSZkpHhST1q78NqeJ+aFh4GEYiXfpg+jdttfMj+ejY77G6+Mi0Oiz2AFmdMhWjkTe715O1V/+3Q9wPgFpPktpZiMkqHVDiBEDkgq109tzcnVRTOAZxssxv4E5l0QcGgBa/8tnHt9543yPXntzHIbmfG82Ic+H9FgAufSD/7mBZbOvJXUHqAue5n+2HACbgAqShxMOBHxbBvW4+y1VeV4BUGtj2RH67kdwtAHz/B/hfhJg/mJra2B5OVZ2Xl6AVUqrr0I7nYPmBVFtWIjMbi2lnUVc/0CmpQ8zTEea0vJI0jBZWewMW6zFOD0bWPNolBD333vh/BdZ/gYO1u2qMPm6hul8gpXmMohsFG2x8MjXVa1K9898dfyduLCuIKGODrhaBVnLArrBOhgMa+VyvUrrhKb0aZrtd7bzDYSaEUFfjh7LBxnWl+qcunb/7B8c77a8/+K03rpHAqVOwb/s2hDf/PNKsvO+MA27/6r3Ha8dxpPqrQzl8N2N2WeOrD9a+H+/c06MJMLi88dbaS3MLeIbbSrlTU9wiI48Aktq3fOZncF9+Yq0tq6xOA3NcvoLKkTOCdUK7ubYlK93aEIbNjepYzONjWbH2HRby3XZy/Uva9vA8O45JhBA+6c10vZlMV7bWYiaDlB+UdHHRFeVQ3t1i9UGpTBzCM3lYpv52eaJJYOSrQG6aehC0PxVk1/bzvndf2L30xN2n2+nuz+SDjT9y923Ij3Uh4LOi4NwBhHZ846mmvfFveo5ySIczY0NhTWDhq8OxQGADQjOrxrD4VW/bz8rbt1rIbpiqQ9Q3i9zJufs6efFUsXHySjvZ/qn1zeaZKx8sPw3AabZmE8uuvwPN1bd7kqeJwOYKdczAV8Roayw3LSvWr9S7l7+USJmWaO4S2LZAPoyxTfWk8PzzfSusLm3hDGDdMuQAVirsJIwhfCZmw/944+ToFy0YEJEoiMcHFqFCgo3IRn3+WJBiXB+NmOWTrBj9XrV96Rug1sTD0ejWebDqALvs7sVvj/veblxON7n7QI5CfRzu6dOLBSpjpMAJqZ3UaiVyXnglCD5bgSPsvCHhVDv1JQvTl4K98uEr5+3vpHr6CIhduRq5z+LPRHAKw46n7F/c927srg4DyyhgQmC03LXFmaVbkwjnFlobnO5rmaipf0dKf9Gy/PIqxxUJNo0UdeVhD8OnYzG6Ig43CD60h96wAhAADbsOlRx0BhJaAtspNXG6feFhel20iUujeo2iM1YSo7f1x+9657Ubs2efifWUEnNpgFmhlQNT7doHp3Vv21E22HxS0CaB411HTlgnDRQWquu4hJrUjoRxaps4uf7sewLaounmebhUSS62ip8FdJer+dRjjyGd7TtvHVLdrCRCmEioqE4qnsZCoxqQZsSkFVLMVotXWkF0F9AKj8Ps7VqAMy0HoWaLSV46dzsGpXBEDGKw2PembQ7WSTkgQhsRXIyrO30GOgPgws2dT71ibWsc8vLatLHaeu605CJsWijH7oPteIw20ftcFHGh+uaecUKSkgAzeAzWZcUmLK/qNau+1Vr5NJSQ2urD6CyQfVWngiG5LAcZVkVmKqWg6eW3tmlWGHC1ysQFCUYCwTph2fiK6mOdx4shX7vgbf1qpfpHF4Hyw3TTWR5m9EQsdEqau3bUoi9d1vrqaJhpPeWg6NL1jmD9cPWV8mNhK3TluTieuZdm+ti52YPcZiMXJkVCA83STHkkJetQ0El3auurv9Z+UGreGfLRhzPd/NrxFL6sRuA8kLYDyY3yfB/+tqCg78VtEEldz/i+NPOq2FklmWfl+h+kaucBn6b3z9bgAMTckLpJqDkqoKGqpbmReYSeOFdFOvmG+TxXHJIYZFUqrhWDPK93rj194htvfOSo3iVq6YqIkg2wUPRzr09IagkokiEEy1YGI5TlMYBwlzfhiONEYkqwKbJb9rt4wW0bGp/GqPVb1srsXI1oZvdcLFApgVd+6dmfbsHvzNfubuqd6TQLVdm47SvIs0iEC/Dibc3zqDqG6mOyRwNZw83fh3wzNdP/55733PzkrDzbfq4fM4hBzii7s3uuct4dXfECyoIoi6kc3f10U23fozT9gSXnbj+KUNXJYqiDMbbLfMHom9lDztXBN0DdukFMNEy76v59CdhZuVfOSr8ydYeZL1UXo0VMNpKzrubLS9FCEImNWT4CDzrVAR5/D276ZOcH6/GNL8lHJ38TobxR5jJjl1w/f70IVf77AzF/RRMHBazR+idiMYj17rXp5Y9e/GEJhjPLgk7dCN+iKUuuQ9e75QtLXiu+OzP8SKHIRYXiuXzt3vc39eQV9WT8j+/+xmu/seyQ7JtupIOWkifMQevTi1ZwcpNUCii7QpmrYHywa/EODArRk0IIe0/hQigzYtylJomu8FITYJAmkEaS7hrmsOhdTOKsomOvEpQS8j4KBX7AoCG7Itt8183HL30g/I+A/na+duI3Ur17L9PO6/PQrpN9kWff897oCNeLDoq4GTtil/Zrvb7lMMCySxwc+6jJjlW716yur3//Q38Lla7Clge8GJ3YkVQOC7Fq5pUy5nrcbI77kvmxt1cH+0zs0wuIhTJvZN0QFoqbVoyesVA+10xvvtKr8T88+fbLP3V7DYgmkAZ5MGoeYLtIgGYh78vMwpcVqJzL8tpVDMtYDH9nWtdv9qAkogYZBAwAqAaRZYNPVk39uqrCSz7czATdDMXow9OWD7ngINdhyHv1pybtGYb4cdAeXOB6+8eZmWF07YcuvE/Pemr+Vl6ulfnGid/yttlKTT1MbT0C2xGgHF2L26AV3v4DRZZFdFmHIhNprSyOQ5bdiLG8SouTphq/xpvx7/vOjb9z73uqzx9VvFPuAQz/NpajtkXxNg8ApRxk8K4LUgNj6LNLEuZyjaShQKeOmOYaKl1Q42ALATSkTmpYbSGry2E2gFCmdrqeplc+narxXz/xzhvnb7dnncqhDIzJtS+IYs8KBkpK10SNqTBdZYn+UXPjC8fTaNrWu38eKq6ECILc6cvFrsmVtYJY7/w5T80zJ3Hz83dSEf+2xqwcrGW/6830r4VskCsMn44ZMnc1kEadtcZtgDtpuvu17u3P9rrMYb1qVqlAIHn9Xzz7+OiXkKrvQcjfEUKRMWQpL0efg8VrNE4gNegy2zZIzySOSaQuE01ll7YgB62mNJF0XUBDYiThAcmHSm1sqx16aq+3Tf33T7796jlgdasuzKuZtY97tfv3YfHpBHsuRJQSCoBZMN5Ul6KQCzCBrbHLJeu7Oa1JWgMZuWcjVZR2ADaddGAGeq6kkFKbqZ5cTU31B57a//fEteu/xMeQnm/rNRFupMP9MAckzSRUBBsG2VKLFeBD70H1hSdu/tWyrd8BaVNg0asIu5LXZrGF4JI346Y9f/d7UL1U3TJnG3Tibc/97uVfuet723r8BgNTDYwMTJLXIpPBW3czAM8d/8YrT9zK+CG7Pmj3vXv3IrD7wwJ+5LnHRw9neXwLPLwBFjYtxELABrvUx5rQWNCUQg3ymqCCQESnFzuA0Cn4jACq5P5bSOmz3qZP+OTaR+79dlxYBKJXzW+Gsd391ks/d/lX/DoMDxg1nZVwo1KAzGQqOnMiQzCFGgCSA3IXWZv28ro793Xqe6GwpMXQSg2AHZPXTT35nN2c/ME9j2FnYY7Pu+8fu99QC/hzXNDtWgts2+QhzRKHTy8NssADj+xcBnb+j9u+MV/aZs3dhl39bQC//WJd87HuhBPnYHwMCe/efRLAky/lM5w7B3vssdvrHdx958qv4I9xzCCzeaHN5zPGY/iwMKirqjHngPM+IZ4mLhtI3ETk2pwAzyxfrNtqWH2HjZifNyfs8cTFCqIr5vO8et3OehELIE4tNKzufbK24M57PmrG6dPgww+Dj+5hnn4nfY9v65lfjPFon2LyAiAzK8owyy0xWzBCHp2zR47NtJWIHK12bmdj8CdovJTNmwloKRRy51xef9Kf+cUetXsoCU9wX+zGOudiyV3wLv8vkOt4ebw8XkykojUXISS1i7Gk838YYxTZArzu8OnLS/byeDFHQSYy0ALFNK8PuIADzit29uUCu9YJfMkglD+FY1Yrb5as/adinIPpFHQ1kwkeZ9DQYSuY5jReA3D/HOI48zLRvNiGJACc+dO1rgkAdr95qKqBuWRa7oprhuh6ENxPhm+6eP74Naun065ufAGVTBlDO/VpV6rGQEuyrLBWkc5YGFtZVU+Zo2qVoCorrZyL+MKm0ymKSGctTg0sS8CUxTrJHE3rNRMjrIidcj21kphOUZZA3crKkJtETWpLg+GU1a6sCPTKxAIFJrH2oqWbK9SZByYYLGdEnCY0LQqo3U1F6CvA5qHwMUObI7SsJ6zhscghn1StiqGsd/NXrZtVipZlAQAys+QeGitSrKoKXlepiPQqFtY3ZgYwxXQKFHmlqhYZNy0MUsZW1jX7mQUd5shgraNpFeleTRMNZFvaNIDDPA9s3WpXMHlQoCdvm7y0FrWInEItNvBYGAgUkFmaOjSAx8anITOmCoDa0uWUYtX5dmsRBg6irLKCRQZVDZhbnaoapIlyqiwLTKddNPzs6SoDy0HOqgELh6pZxFMDIoOKvBSZsmllZWAqd8e7747Z4JVm1pA2PswBuxIMZlnxXsLf6rJXcVhWJNwdMAsJVChVDJHPnKHmpCoHG4MBmayMhUkejJbKjk5TJ9xlgxDlglQYB10+HyWELDqgslbOhl0nx0JgGIAt1vJGUsoDIDLSOBiWgFRM8zVNRU+5EEDLBxjkiF1KRQZJkQ0pIwyRhQAoDtVZYVJyI4ZkgqxElq+X8CCoDRknEEXCXfBhIffMrUvKMdDIKBYOH+V57ijWHWAzIGtaaN1FoFCZgZCPykIRXWIRkalhZAWMWsEFGkDkhmGEUIew3mX20dOwK34aEGm5FMDO7ZkJJcDIAXIHwIGmuWMiIoFmBNKQDIKKzEuSmOZiYMFRVxG3BKDEgU8lViKshMGlWOQoodLzAUAodtkqlsqRElSGPum2LfssoqJgQ6EuUBaScpSKcIBmEKFiEBpXy+i6C7SfBeIzRr4R6Ko8LIbk/2qqp/8w5OUvKFv73UCvBGtAtQZA7hlhG7QO++pqHKMC0LArbOQwlwnuYEao6x0hOrpA0AqONtK8i01TBERQSW4NpMaM7h3BHHPJjKgENHC2gAKBXIYNiNHMr7vjiokOY3CXWbBNdy+s9zZKqEFYoMokFIQ1IK9CqGHuAHNKJcQgYAyiSzToeiFPE1Ab1BBoAtjAlWCKELckimRtQRMQTnIi1wQGZWSCvF8HjuAe1ffGEH1K2Q7hU8C6or8Ka4KG1jUBdxeTAQ1C57xyKZl184AgB+6msAVw2Ndb3CbZl8NDIJEDsi6jtWO1URoQnDgUCGYSahpuCNpFAkgNjWZdTUIlQAzG4PLCwBZkgoOiEoRaZApdnIK5FCAvAoxdaQkZYIjUJCXUWcjbLiIQ2021+33u+mAHLy6mDp6CXXnbXd8phK9jV8pBZC9BqV1JVZeGrAjBHDy2lz2m67PGAC4HxcIIuZQs2G5XxkSZzSq+Qq3LxVn9dYJyJIhO8wZkDSK4MwQqh+gybz2xsdnxAiTakFLZzZWVz7I75WmOk4kuKJJYg1j2mdSzg7fjSVUwtt4Vzhk4RYq5pMY6p/mIROsw6xoSqKWhFaySpwhjtNnCC06yZudRjhICTY2813loolR71041QmYg3F0ZCUPn1xt2McF9K1aoIVlLngiLLgWYRMm6/r80AOud71aVhCnF8bz6ABjZzaUGPQkhsauF3RViEjsGQhnINIujkdgY9jqZdP87CGagkUIjYgwqk4NGp5wDFzyYGmfXNMQFGmXeB1oj8XOatj91/D1Xb75s4L48/sM7EPaZaGcRMPMPAcBT0OkONsAhl8+j8NOnwdMA8PCBz56C+kKKXPzdPNQe+6+3+P65c52LavGzGbve98+5uYsIB683cx8tu9aje3PDuXN7rcrm855jJv01l+U49Pfa9zxL5n7U/M5hRa+5p/bcVMueafFe87dn+7Tsd7NUztMH5reQ4rnsN73PV0fNYckedjRx+vBnB/Zw7qL9/wEeccVbTN2jVwAAAABJRU5ErkJggg==";
  const hasR = (r, k) => (" " + (r || "") + " ").indexOf(" " + k + " ") > -1;
  const badge = (r) => (hasR(r, "admin") ? '<img class="pp-bd pp-mod" src="' + IMG_M + '" alt="MOD" title="Moderador">' : "") + (hasR(r, "verified") ? '<img class="pp-bd pp-ver" src="' + IMG_V + '" alt="Verificado" title="Cuenta verificada">' : "");
  const $$ = (s) => document.querySelector(s);
  const lj = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const load = (src) => new Promise((ok, ko) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---- estadísticas de una carrera (la actual o una guardada) ---- */
  function statsOf(X, quiet) {
    if (!X || !X.hist) return null;
    if (!X._cid) { if (quiet) return null; X._cid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
    const t = X.titles || {}, tr = {};
    CATS.forEach((s) => (tr[s] = { d: X.hist.filter((h) => h.s === s && h.rank === 1).length, c: X.hist.filter((h) => h.s === s && h.cr === 1).length }));
    return {
      id: X._cid, name: X.name || "—",
      pts: X.hist.reduce((a, h) => a + (+h.pts || 0), 0),
      wins: X.wins || 0, pods: X.pods || 0, poles: X.poles || 0,
      titles: (t.f1 || 0) + (t.f2 || 0) + (t.f3 || 0) + (t.fe || 0) + (t.f4 || 0),
      seasons: X.hist.length, tr, t: Date.now(),
    };
  }
  const careerStats = () => (typeof S === "undefined" ? null : statsOf(S));

  /* ---- subida ---- */
  async function pushAll() {
    if (!U || busy || localStorage.getItem("pp_priv2") !== "yes") return; busy = true; btn.dataset.s = "1";
    try {
      const u = db.collection("users").doc(U.uid), b = db.batch(), cur = {};
      for (let i = 0; i <= 10; i++) {
        const raw = localStorage.getItem("pp_sv_" + i);
        if (!raw) continue;
        const o = JSON.parse(raw);
        b.set(u.collection("saves").doc("s" + i), { t: o.t || 0, l: o.l || "", json: raw });
        const x = statsOf(o.d && o.d.S, true);
        if (x && (!cur[x.id] || x.seasons > cur[x.id].seasons)) cur[x.id] = x;
      }
      const ex = {};
      (await u.collection("careers").get()).docs.forEach((d) => (ex[d.id] = d.data()));
      Object.values(cur).forEach((x) => { const e = ex[x.id]; if (!e || !e.tr || x.seasons > (e.seasons || 0)) { b.set(u.collection("careers").doc(x.id), x); ex[x.id] = x; } });
      const c = careerStats();
      if (c) { b.set(u.collection("careers").doc(c.id), c); ex[c.id] = c; }
      const meta = {}; KEYS.forEach((k) => (meta[k] = localStorage.getItem(k) || "[]"));
      b.set(u, { meta, updated: Date.now() }, { merge: true });
      await b.commit();
      const all = Object.values(ex);
      if (all.length) {
        const sum = (k) => all.reduce((a, x) => a + (x[k] || 0), 0), tr = {};
        CATS.forEach((s) => (tr[s] = { d: all.reduce((a, x) => a + ((x.tr && x.tr[s] && x.tr[s].d) || 0), 0), c: all.reduce((a, x) => a + ((x.tr && x.tr[s] && x.tr[s].c) || 0), 0) }));
        const tot = { name: U.displayName || "Piloto", pts: sum("pts"), wins: sum("wins"), pods: sum("pods"), poles: sum("poles"), titles: sum("titles"), seasons: sum("seasons"), careers: all.length, tr, trt: tro({ tr }), play: Math.floor(play()), t: Date.now() };
        const sig = JSON.stringify({ ...tot, t: 0, play: Math.floor(tot.play / 60) });
        if (sig !== lastSig) { await u.set({ stats: tot }, { merge: true }); await db.collection("leaderboard").doc(U.uid).set(tot); lastSig = sig; }
      }
    } catch (e) { console.warn("Sync", e); btn.dataset.s = "e"; } finally { busy = false; if (btn.dataset.s === "1") btn.dataset.s = "0"; }
  }
  const later = () => { clearTimeout(tm); tm = setTimeout(pushAll, 2500); };

  /* ---- descarga (al iniciar sesión) ---- */
  async function pull() {
    const u = db.collection("users").doc(U.uid);
    const [snap, sv] = await Promise.all([u.get(), u.collection("saves").get()]);
    sv.forEach((d) => {
      const i = d.id.slice(1), loc = lj("pp_sv_" + i, null), x = d.data();
      if (!loc || (loc.t || 0) < x.t) localStorage.setItem("pp_sv_" + i, x.json);
    });
    const m = (snap.data() || {}).meta || {};
    const rp = (((snap.data() || {}).stats || {}).play) || 0;
    if (rp > play()) localStorage.setItem(PT, String(rp));
    KEYS.forEach((k) => {
      const a = lj(k, []), b = JSON.parse(m[k] || "[]");
      if (k === "pp_tro") localStorage.setItem(k, JSON.stringify([...new Set([...a, ...b])]));
      else { const seen = new Set(), z = [...a, ...b].filter((x) => { const s = JSON.stringify(x); return seen.has(s) ? 0 : seen.add(s); }); z.sort((p, q) => q.sc - p.sc); localStorage.setItem(k, JSON.stringify(z.slice(0, 10))); }
    });
    try { TRO = lj("pp_tro", []); } catch (e) {}
    await pushAll();
  }
  function wipeLocal() {
    for (let i = 0; i <= 10; i++) localStorage.removeItem("pp_sv_" + i);
    KEYS.forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem(PT);
    try { TRO = []; } catch (e) {}
  }

  /* ---- tiempo de juego: suma segundos solo con la pestaña visible ---- */
  setInterval(() => { if (document.hidden) return; try { localStorage.setItem(PT, String(play() + 10)); } catch (e) {} }, 10000);
  setInterval(() => { if (U && !document.hidden) pushAll(); }, 300000);

  /* ---- enganches al juego (sin modificar su lógica) ---- */
  function hook() {
    const w = (name) => { const f = window[name]; if (typeof f !== "function") return; window[name] = function () { const r = f.apply(this, arguments); later(); return r; }; };
    ["svWrite", "slotDel", "slotImp", "checkTr", "end", "opRec"].forEach(w);
    try { svWrite = window.svWrite; slotDel = window.slotDel; slotImp = window.slotImp; checkTr = window.checkTr; end = window.end; } catch (e) {}
    document.addEventListener("visibilitychange", () => { if (document.hidden) pushAll(); });
  }

  /* ---- interfaz ---- */
  const css = document.createElement("style");
  css.textContent = `#acm{position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:14px}
#acm>div{background:#14161c;color:#eee;border:1px solid #333;border-radius:14px;max-width:420px;width:100%;max-height:90vh;overflow:auto;padding:18px}
#acm input{width:100%;padding:10px;margin:5px 0;border-radius:8px;border:1px solid #444;background:#0d0f13;color:#fff;box-sizing:border-box;font-size:16px}
#acm button{padding:10px 14px;margin:4px 0;border-radius:8px;border:0;cursor:pointer;font-weight:700;width:100%}
#acm .p{background:#e10600;color:#fff}#acm .s{background:#2a2d36;color:#fff}#acm .e{color:#ff7b7b;font-size:13px;min-height:16px}
#acm table{width:100%;font-size:13px;border-collapse:collapse}#acm td,#acm th{padding:4px;text-align:left;border-bottom:1px solid #2a2d36}
#acm .g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}#acm .g div{background:#1d2028;border-radius:8px;padding:8px;text-align:center}#acm .g b{display:block;font-size:20px}`;
  css.textContent += `
.bar .ut{gap:12px}
.bar .ut>span:first-child{font-weight:800;letter-spacing:.14em;opacity:1;color:#fff;display:flex;align-items:center;gap:8px}
.bar .ut>span:first-child:before{content:"";width:4px;height:14px;border-radius:2px;background:#e10600;box-shadow:0 0 10px #e10600aa}
.bar .ut nav{display:flex;align-items:center;gap:4px;overflow-x:auto;scrollbar-width:none}
.bar .ut nav::-webkit-scrollbar{display:none}
.bar button.nv{white-space:nowrap;background:transparent;border:1px solid transparent;transition:background .15s,border-color .15s,transform .15s}
.bar button.nv:not(.acb):hover{background:#ffffff14;border-color:#ffffff22;transform:translateY(-1px)}
.bar button.nv:not(.acb):before{margin-right:6px;font-size:12px}
.bar nav>.nv:nth-child(2):before{content:"💾"}.bar nav>.nv:nth-child(3):before{content:"❓"}
.bar nav>.nv:nth-child(4):before{content:"📰"}.bar nav>.nv:nth-child(5):before{content:"🏠"}
.bar button.acb{display:flex;align-items:center;gap:8px;padding:3px 14px 3px 3px;margin-right:6px;background:linear-gradient(135deg,#2a2a3d,#1c1c2b);border:1px solid #3a3a52;box-shadow:0 2px 10px #0006}
.bar button.acb:hover{border-color:#e10600;box-shadow:0 0 0 3px #e1060033}
.bar button.acb.out{background:linear-gradient(135deg,#e10600,#a30400);border-color:#ff4a43;padding:6px 14px}
.acb .av{position:relative;width:26px;height:26px;border-radius:50%;flex:none;background:linear-gradient(135deg,#e10600,#7a1fff);color:#fff;font:800 12px Inter,sans-serif;display:flex;align-items:center;justify-content:center;background-size:cover;background-position:center}
.acb .av:after{content:"";position:absolute;right:-2px;bottom:-2px;width:9px;height:9px;border-radius:50%;background:#2ecc71;border:2px solid #1c1c2b}
.acb[data-s="1"] .av:after{background:#f5a623;animation:acp 1s infinite}.acb[data-s="e"] .av:after{background:#ff4a43}
@keyframes acp{50%{opacity:.35}}
.acb .nm{max-width:110px;overflow:hidden;text-overflow:ellipsis}
.pp-bd{display:inline-block;vertical-align:middle;margin-left:6px;flex:none}.pp-ver{width:16px;height:16px}.pp-mod{height:13px;width:auto}
.bar nav>.nv:nth-child(6):before{content:"🏆"}
#acm .mu2{color:#999;font-size:13px;margin:4px 0}
#acm .tabs{display:flex;gap:6px;margin:10px 0}
#acm .tabs button{width:auto;flex:1;margin:0;padding:8px 4px;font-size:12px}
#acm .tabs button.on{background:#e10600}
#acm .rk{overflow-x:auto;margin:8px 0}#acm .rk table{min-width:0}#acm .rk.lb td,#acm .rk.lb th{padding:5px 3px;font-size:12px;white-space:nowrap}#acm .rk.lb td:nth-child(2){white-space:normal;word-break:break-word}
#acm .rk .c{text-align:center}#acm tr.r{cursor:pointer}#acm tr.r:hover{background:#ffffff0d}
#acm .sm{width:auto;padding:5px 9px;font-size:12px;margin:0}
#acm .rp{background:#1d2028;border-radius:8px;padding:8px 10px;margin:6px 0;font-size:13px;word-break:break-word}
@media(max-width:560px){.acb .nm,.acb .pp-bd{display:none}.bar button.acb{padding:3px}.bar button.acb.out{padding:6px 10px}.bar .ut>span:first-child{display:none}.bar .ut nav{margin-left:0;width:100%}}`;
  document.head.appendChild(css);

  function modal(html, w) {
    let m = $$("#acm"); if (!m) { m = document.createElement("div"); m.id = "acm"; m.onclick = (e) => e.target === m && m.remove(); document.body.appendChild(m); }
    m.innerHTML = "<div>" + html + '<button class="s" onclick="document.getElementById(\'acm\').remove()">Cerrar</button></div>';
    m.firstChild.style.maxWidth = w ? w + "px" : "";
  }
  const err = (e) => { const x = $$("#acerr"); if (x) x.textContent = ({ "auth/invalid-credential": "Correo o contraseña incorrectos.", "auth/email-already-in-use": "Ese correo ya está registrado.", "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.", "auth/invalid-email": "Correo inválido.", "auth/popup-closed-by-user": "" })[e.code] || e.message; };

  function loginView(reg) {
    modal(`<h2 style="margin-top:0">${reg ? "Crear cuenta" : "Iniciar sesión"}</h2>
${reg ? '<input id="acn" placeholder="Nombre de piloto" maxlength="20">' : ""}
<input id="ace" type="email" placeholder="Correo"><input id="acp" type="password" placeholder="Contraseña (mín. 6)">
<div class="e" id="acerr"></div>
<button class="p" id="acgo">${reg ? "Registrarme" : "Entrar"}</button>
<button class="s" id="acgg">Continuar con Google</button>
${reg ? "" : '<button class="s" id="acrs">Olvidé mi contraseña</button>'}
<button class="s" id="acsw">${reg ? "Ya tengo cuenta" : "Crear una cuenta"}</button>`);
    $$("#acsw").onclick = () => loginView(!reg);
    $$("#acgg").onclick = () => auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(err);
    if (!reg) $$("#acrs").onclick = () => { const e = $$("#ace").value; if (!e) return err({ message: "Escribe tu correo primero." }); auth.sendPasswordResetEmail(e).then(() => ($$("#acerr").textContent = "Te enviamos un correo para restablecerla.")).catch(err); };
    $$("#acgo").onclick = async () => {
      const e = $$("#ace").value.trim(), p = $$("#acp").value;
      try {
        if (reg) { const n = ($$("#acn").value.trim() || "Piloto"); const c = await auth.createUserWithEmailAndPassword(e, p); await c.user.updateProfile({ displayName: n }); await pushAll(); }
        else await auth.signInWithEmailAndPassword(e, p);
      } catch (x) { err(x); }
    };
  }

  async function profileView() {
    modal("<p>Cargando…</p>");
    try {
      await pushAll();
      const d = (await db.collection("users").doc(U.uid).get()).data() || {}, s = d.stats || {};
      modal(`<h2 style="margin:0">👤 ${esc(U.displayName || "Piloto")}${badge(myRole)}</h2><p style="color:#999;margin:2px 0">${esc(U.email || "")} · ☁️ partidas sincronizadas</p>
<div class="g"><div><b>${s.pts || 0}</b>puntos totales</div><div><b>${s.wins || 0}</b>victorias</div><div><b>${s.pods || 0}</b>podios</div><div><b>${s.poles || 0}</b>poles</div><div><b>${tro(s)}</b>trofeos</div><div><b>${s.seasons || 0}</b>temporadas</div></div>
<div class="g" style="grid-template-columns:1fr"><div><b>${fmtT(play())}</b>tiempo de juego</div></div>
<h3>🏆 Mis trofeos por categoría</h3>${trTable(s)}
<p style="color:#999;font-size:13px">${s.careers || 0} carrera(s) registradas. Las estadísticas se actualizan al guardar y al terminar cada temporada.</p>
<button class="p" id="acrank">🏆 Ver ranking global</button><button class="s" id="achem">📰 Hemeroteca de la revista</button>${hasR(myRole, "admin") ? '<button class="s" id="acadm">🛡️ Panel de administración</button>' : ""}
<p class="mu2" style="user-select:all;word-break:break-all">ID de cuenta: ${esc(U.uid)}</p>
<button class="s" id="acname" style="margin-top:10px">Cambiar nombre de piloto</button><button class="s" id="acout">Cerrar sesión</button><button class="s" id="acdel" style="background:#3a1517;color:#ff9a95">Eliminar mi cuenta y mis datos</button>`);
      $$("#acrank").onclick = () => rankView(); $$("#achem").onclick = () => { if (window.mgArch) window.mgArch(); }; const ad = $$("#acadm"); if (ad) ad.onclick = () => adminView();
      $$("#acname").onclick = async () => { const n = prompt("Nuevo nombre:", U.displayName || ""); if (n) { await U.updateProfile({ displayName: n.slice(0, 20) }); setBtn(U); await pushAll(); profileView(); } };
      $$("#acout").onclick = async () => { await pushAll(); await auth.signOut(); };
      $$("#acdel").onclick = async () => {
        if (!confirm("¿Eliminar tu cuenta y todos tus datos en la nube (partidas, estadísticas y ranking)? No se puede deshacer. Las partidas de este dispositivo se conservan.")) return;
        try {
          skipWipe = true; busy = true;
          const u = db.collection("users").doc(U.uid);
          for (const c of ["saves", "careers"]) { const q = await u.collection(c).get(); await Promise.all(q.docs.map((d) => d.ref.delete())); }
          await db.collection("leaderboard").doc(U.uid).delete();
          await u.delete();
          await U.delete();
        } catch (e) { skipWipe = false; busy = false; modal("<p>" + (e.code === "auth/requires-recent-login" ? "Por seguridad, cerrá sesión, volvé a entrar y repetí la eliminación. Tus datos en la nube ya se borraron; falta eliminar la cuenta." : esc(e.message)) + "</p>"); }
      };
    } catch (e) { modal("<p>No se pudo cargar: " + esc(e.message) + "</p>"); }
  }


  /* ---- roles (verificado / admin): se leen de la colección "roles", que solo el admin puede escribir ---- */
  async function loadRoles() {
    try { const q = await db.collection("roles").get(); Object.keys(ROLES).forEach((k) => delete ROLES[k]); q.forEach((d) => (ROLES[d.id] = rolOf(d.data()))); }
    catch (e) { try { const d = await db.collection("roles").doc(U.uid).get(); if (d.exists) ROLES[U.uid] = rolOf(d.data()); } catch (x) {} }
    myRole = (U && ROLES[U.uid]) || ""; setBtn(U);
  }
  const noPerm = (e) => (e && e.code === "permission-denied" ? "Sin permiso. ¿Ya publicaste las reglas de Firestore (carpeta firebase)?" : (e && e.message) || "Error");

  function trTable(x) {
    if (!x || !x.tr) return '<p class="mu2">Aún sin detalle por categoría: se completa al guardar la próxima partida.</p>';
    return '<div class="rk"><table><tr><th>Categoría</th><th class="c">Pilotos</th><th class="c">Constructores</th><th class="c">Total</th></tr>' +
      CATS.map((s) => { const q = x.tr[s] || {}; return `<tr><td style="color:${catC(s)}"><b>${esc(catN(s))}</b></td><td class="c">${q.d || 0}</td><td class="c">${q.c || 0}</td><td class="c"><b>${(q.d || 0) + (q.c || 0)}</b></td></tr>`; }).join("") + "</table></div>";
  }

  let LB = [];
  async function rankView(sort) {
    sort = sort || "pts"; modal("<p>Cargando…</p>");
    try {
      await pushAll(); await loadRoles();
      LB = (await db.collection("leaderboard").orderBy("pts", "desc").limit(100).get()).docs.map((d) => ({ id: d.id, ...d.data() }));
      const key = { pts: (x) => x.pts || 0, trt: tro, wins: (x) => x.wins || 0, play: (x) => x.play || 0 }[sort];
      LB.sort((a, b) => key(b) - key(a));
      const me = LB.findIndex((x) => x.id === U.uid);
      modal(`<h2 style="margin:0">🏆 Ranking global</h2>
<p class="mu2">${LB.length} pilotos · ${me >= 0 ? "Tu posición: #" + (me + 1) : "Todavía no apareces: guarda una partida."}</p>
<div class="tabs">${[["pts", "Puntos"], ["trt", "Trofeos"], ["wins", "Victorias"], ["play", "Tiempo"]].map(([k, l]) => `<button class="s${k === sort ? " on" : ""}" data-k="${k}">${l}</button>`).join("")}</div>
<div class="rk lb"><table><tr><th>#</th><th>Piloto</th>${CATS.map((s) => `<th class="c" style="color:${catC(s)}">${esc(catN(s))}</th>`).join("")}<th class="c">🏆</th><th>⏱</th><th>Pts</th></tr>
${LB.map((x, i) => `<tr class="r" data-i="${i}"${x.id === U.uid ? ' style="color:#f5c542"' : ""}><td>${i + 1}</td><td>${esc(x.name || "Piloto")}${badge(ROLES[x.id])}</td>${CATS.map((s) => `<td class="c">${trN(x, s) || "·"}</td>`).join("")}<td class="c"><b>${tro(x)}</b></td><td>${esc(fmtS(x.play))}</td><td>${x.pts || 0}</td></tr>`).join("")}</table></div>
<p class="mu2">Toca un piloto para ver su detalle. Las columnas F4–FE muestran los trofeos por categoría (campeonatos de pilotos + constructores); 🏆 es el total y ⏱ el tiempo de juego.</p>
<button class="s" id="rkpf">👤 Mi perfil</button>${hasR(myRole, "admin") ? '<button class="s" id="rkadm">🛡️ Panel de administración</button>' : ""}`, 760);
      document.querySelectorAll("#acm .tabs button").forEach((b) => (b.onclick = () => rankView(b.dataset.k)));
      document.querySelectorAll("#acm tr.r").forEach((r) => (r.onclick = () => playerView(LB[+r.dataset.i])));
      $$("#rkpf").onclick = profileView; const ad = $$("#rkadm"); if (ad) ad.onclick = () => adminView();
    } catch (e) { modal("<p>No se pudo cargar: " + esc(noPerm(e)) + "</p>"); }
  }

  function playerView(x) {
    modal(`<h2 style="margin:0">${esc(x.name || "Piloto")}${badge(ROLES[x.id])}</h2><p class="mu2">${x.id === U.uid ? "Este eres tú" : "Perfil del piloto"} · ${x.seasons || 0} temporadas · ${x.careers || 0} carrera(s)</p>
<div class="g"><div><b>${x.pts || 0}</b>puntos</div><div><b>${x.wins || 0}</b>victorias</div><div><b>${x.pods || 0}</b>podios</div><div><b>${x.poles || 0}</b>poles</div><div><b>${tro(x)}</b>trofeos</div><div><b>${fmtT(x.play)}</b>tiempo de juego</div></div>
<h3>🏆 Trofeos por categoría</h3>${trTable(x)}
<button class="s" id="pvbk">← Volver al ranking</button>`, 760);
    $$("#pvbk").onclick = () => rankView();
  }

  /* ---- panel de administración (las reglas de Firestore son las que realmente protegen estas acciones) ---- */
  async function adminView(tab) {
    if (!hasR(myRole, "admin")) return;
    tab = tab || "u"; modal("<p>Cargando…</p>");
    try {
      let body = "";
      if (tab === "u") {
        const lb = (await db.collection("leaderboard").orderBy("pts", "desc").limit(200).get()).docs.map((d) => ({ id: d.id, ...d.data() }));
        await loadRoles();
        body = `<input id="adq" placeholder="Buscar piloto…"><div class="rk"><table>${lb.map((x) => { const r = ROLES[x.id] || ""; return `<tr data-n="${esc((x.name || "").toLowerCase())}"><td>${esc(x.name || "Piloto")}${badge(r)}<br><span class="mu2">${esc(x.id)}</span></td><td style="text-align:right"><button class="s sm" data-u="${esc(x.id)}" data-v="${hasR(r, "verified") ? 0 : 1}">${hasR(r, "verified") ? "Quitar ✔" : "Dar ✔"}</button></td></tr>`; }).join("")}</table></div>
<p class="mu2">Dar verificado por ID de cuenta (para quien aún no está en el ranking):</p><input id="adid" placeholder="ID de cuenta"><button class="p" id="adgo">Dar verificado</button><div class="e" id="aderr"></div>`;
      } else {
        const fb = (await db.collection("feedback").orderBy("t", "desc").limit(30).get()).docs.map((d) => d.data());
        body = fb.length ? fb.map((x) => `<div class="rp"><b>${esc(x.type || "")}</b> · v${esc(x.ver || "?")} · ${esc(x.lang || "")} · ${new Date(x.t || 0).toLocaleString()}<br>${esc(x.msg || "")}${x.contact ? `<br><span class="mu2">📧 ${esc(x.contact)}</span>` : ""}${x.ctx ? `<br><span class="mu2">${esc(String(x.ctx).slice(0, 160))}</span>` : ""}</div>`).join("") : '<p class="mu2">No hay reportes.</p>';
      }
      modal(`<h2 style="margin:0">🛡️ Administración</h2><div class="tabs"><button class="s${tab === "u" ? " on" : ""}" data-k="u">Usuarios</button><button class="s${tab === "r" ? " on" : ""}" data-k="r">Reportes</button></div>${body}<button class="s" id="adbk">← Volver</button>`, 760);
      document.querySelectorAll("#acm .tabs button").forEach((b) => (b.onclick = () => adminView(b.dataset.k)));
      $$("#adbk").onclick = () => rankView();
      const setV = async (id, on) => {
        const r = db.collection("roles").doc(id), cur = ROLES[id] || "", extra = { t: Date.now(), by: U.uid };
        if (hasR(cur, "admin")) await r.update({ verified: !!on, ...extra }); /* admin: conserva role "admin" y solo cambia "verified" */
        else if (on) await r.set({ role: "verified", verified: true, ...extra });
        else await r.delete();
      };
      document.querySelectorAll("#acm [data-u]").forEach((b) => (b.onclick = async () => { b.disabled = true; try { await setV(b.dataset.u, b.dataset.v === "1"); adminView("u"); } catch (e) { b.disabled = false; alert(noPerm(e)); } }));
      const q = $$("#adq"); if (q) q.oninput = () => document.querySelectorAll("#acm tr[data-n]").forEach((r) => (r.style.display = r.dataset.n.includes(q.value.trim().toLowerCase()) ? "" : "none"));
      const go = $$("#adgo"); if (go) go.onclick = async () => { const id = $$("#adid").value.trim(); if (!/^[A-Za-z0-9]{10,40}$/.test(id)) { $$("#aderr").textContent = "ID no válido."; return; } try { await setV(id, true); adminView("u"); } catch (e) { $$("#aderr").textContent = noPerm(e); } };
    } catch (e) { modal("<p>No se pudo cargar: " + esc(noPerm(e)) + "</p>"); }
  }

  const btn = document.createElement("button");
  btn.className = "nv acb out";
  const setBtn = (u) => {
    if (!u) { btn.className = "nv acb out"; btn.textContent = "👤 Iniciar sesión"; return; }
    const n = u.displayName || "Piloto";
    btn.className = "nv acb";
    btn.innerHTML = '<span class="av">' + (u.photoURL ? "" : esc(n[0].toUpperCase())) + '</span><span class="nm">' + esc(n) + "</span>" + badge(myRole);
    if (u.photoURL) btn.querySelector(".av").style.backgroundImage = "url(" + u.photoURL + ")";
  };
  setBtn(null);
  btn.onclick = () => { if (localStorage.getItem("pp_priv2") !== "yes") { if (window.pvShow) pvShow(); return; } if (!READY) return modal("<h3>Cuenta no configurada</h3><p>Falta pegar la configuración de Firebase al inicio del bloque «Cuentas en la nube».</p>"); U ? profileView() : loginView(false); };
  const nav = document.querySelector("header nav"); (nav || document.body).prepend(btn);
  const rb = document.createElement("button"); rb.className = "nv"; rb.textContent = "Ranking";
  rb.onclick = () => { if (localStorage.getItem("pp_priv2") !== "yes") { if (window.pvShow) pvShow(); return; } if (!READY) return; U ? rankView() : loginView(false); };
  if (nav) nav.appendChild(rb);

  if (!READY) return;
  (async () => {
    for (const m of ["app", "auth", "firestore"]) await load(CDN + m + "-compat.js");
    firebase.initializeApp(FIREBASE_CONFIG); auth = firebase.auth(); db = firebase.firestore(); hook();
    auth.onAuthStateChanged(async (u) => {
      const was = U; U = u; lastSig = ""; if (!u) myRole = ""; setBtn(u);
      if (u) { loadRoles(); try { await pull(); } catch (e) { console.warn(e); } if ($$("#acm")) profileView(); if (typeof slots === "function" && /Guardar y cargar/.test($$("#app").textContent.slice(0, 40))) slots(); }
      else if (was) { if (!skipWipe) wipeLocal(); location.reload(); }
    });
  })();
})();

