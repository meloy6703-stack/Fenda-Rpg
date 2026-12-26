// Gerado: efeitos por versão. Edite pelo editor Homebrew para sobrescrever.
export default {
 "rit_aprimorar_mente": {
  "normal": {
   "efeitos": [
    {
     "alvo": "atributo.?",
     "operacao": "somar",
     "valor": 1,
     "escolhas": [
      "int",
      "pre"
     ]
    }
   ],
   "cobertura": "total"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "atributo.?",
     "operacao": "somar",
     "valor": 2,
     "escolhas": [
      "int",
      "pre"
     ]
    }
   ],
   "cobertura": "total"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "atributo.?",
     "operacao": "somar",
     "valor": 3,
     "escolhas": [
      "int",
      "pre"
     ]
    }
   ],
   "cobertura": "total"
  }
 },
 "rit_aprimorar_fisico": {
  "normal": {
   "efeitos": [
    {
     "alvo": "atributo.?",
     "operacao": "somar",
     "valor": 1,
     "escolhas": [
      "agi",
      "for"
     ]
    }
   ],
   "cobertura": "total"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "atributo.?",
     "operacao": "somar",
     "valor": 2,
     "escolhas": [
      "agi",
      "for"
     ]
    }
   ],
   "cobertura": "total"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "atributo.?",
     "operacao": "somar",
     "valor": 3,
     "escolhas": [
      "agi",
      "for"
     ]
    }
   ],
   "cobertura": "total"
  }
 },
 "rit_armadura_de_sangue": {
  "normal": {
   "efeitos": [
    {
     "alvo": "defesa",
     "operacao": "somar",
     "valor": 5
    }
   ],
   "cobertura": "total"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "defesa",
     "operacao": "somar",
     "valor": 10
    },
    {
     "alvo": "resistencia.balistico",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "resistencia.corte",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "resistencia.impacto",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "resistencia.perfuracao",
     "operacao": "somar",
     "valor": 5
    }
   ],
   "cobertura": "total"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "defesa",
     "operacao": "somar",
     "valor": 15
    },
    {
     "alvo": "resistencia.balistico",
     "operacao": "somar",
     "valor": 10
    },
    {
     "alvo": "resistencia.corte",
     "operacao": "somar",
     "valor": 10
    },
    {
     "alvo": "resistencia.impacto",
     "operacao": "somar",
     "valor": 10
    },
    {
     "alvo": "resistencia.perfuracao",
     "operacao": "somar",
     "valor": 10
    }
   ],
   "cobertura": "total"
  }
 },
 "rit_amaldicoar_arma": {
  "normal": {
   "efeitos": [
    {
     "alvo": "dano.arma.{arma}",
     "operacao": "adicionar_dados",
     "valor": "1d6"
    }
   ],
   "cobertura": "parcial"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "dano.arma.{arma}",
     "operacao": "adicionar_dados",
     "valor": "2d6"
    }
   ],
   "cobertura": "parcial"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "dano.arma.{arma}",
     "operacao": "adicionar_dados",
     "valor": "4d6"
    }
   ],
   "cobertura": "parcial"
  }
 },
 "rit_arma_atroz": {
  "normal": {
   "efeitos": [
    {
     "alvo": "ataque.arma.{arma}",
     "operacao": "somar",
     "valor": 2
    },
    {
     "alvo": "margem.arma.{arma}",
     "operacao": "somar",
     "valor": 1
    }
   ],
   "cobertura": "total"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "ataque.arma.{arma}",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "margem.arma.{arma}",
     "operacao": "somar",
     "valor": 1
    }
   ],
   "cobertura": "total"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "ataque.arma.{arma}",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "margem.arma.{arma}",
     "operacao": "somar",
     "valor": 2
    },
    {
     "alvo": "multiplicador.arma.{arma}",
     "operacao": "somar",
     "valor": 2
    }
   ],
   "cobertura": "total"
  }
 },
 "rit_cineraria": {
  "normal": {
   "efeitos": [
    {
     "alvo": "dtRitual",
     "operacao": "somar",
     "valor": 5,
     "condicao": "naArea"
    }
   ],
   "cobertura": "parcial"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "dtRitual",
     "operacao": "somar",
     "valor": 5,
     "condicao": "naArea"
    },
    {
     "alvo": "custoRitual",
     "operacao": "subtrair",
     "valor": 2,
     "condicao": "naArea"
    }
   ],
   "cobertura": "parcial"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "dtRitual",
     "operacao": "somar",
     "valor": 5,
     "condicao": "naArea"
    },
    {
     "alvo": "custoRitual",
     "operacao": "subtrair",
     "valor": 2,
     "condicao": "naArea"
    },
    {
     "alvo": "dano_ritual",
     "operacao": "maximizar",
     "condicao": "naArea"
    }
   ],
   "cobertura": "parcial"
  }
 },
 "rit_coincidencia_forcada": {
  "normal": {
   "efeitos": [
    {
     "alvo": "teste_pericia",
     "operacao": "somar",
     "valor": 2
    }
   ],
   "cobertura": "total"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "teste_pericia",
     "operacao": "somar",
     "valor": 2
    }
   ],
   "cobertura": "total"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "teste_pericia",
     "operacao": "somar",
     "valor": 5
    }
   ],
   "cobertura": "total"
  }
 },
 "rit_espirais_da_perdicao": {
  "normal": {
   "efeitos": [
    {
     "alvo": "d20.ataque",
     "operacao": "subtrair",
     "valor": 1
    }
   ],
   "cobertura": "total"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "d20.ataque",
     "operacao": "subtrair",
     "valor": 2
    }
   ],
   "cobertura": "total"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "d20.ataque",
     "operacao": "subtrair",
     "valor": 2
    }
   ],
   "cobertura": "total"
  }
 },
 "rit_fortalecimento_sensorial": {
  "normal": {
   "efeitos": [
    {
     "alvo": "d20.pericia.Investigação",
     "operacao": "somar",
     "valor": 1
    },
    {
     "alvo": "d20.pericia.Luta",
     "operacao": "somar",
     "valor": 1
    },
    {
     "alvo": "d20.pericia.Percepção",
     "operacao": "somar",
     "valor": 1
    },
    {
     "alvo": "d20.pericia.Pontaria",
     "operacao": "somar",
     "valor": 1
    }
   ],
   "cobertura": "parcial"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "d20.pericia.Investigação",
     "operacao": "somar",
     "valor": 1
    },
    {
     "alvo": "d20.pericia.Luta",
     "operacao": "somar",
     "valor": 1
    },
    {
     "alvo": "d20.pericia.Percepção",
     "operacao": "somar",
     "valor": 1
    },
    {
     "alvo": "d20.pericia.Pontaria",
     "operacao": "somar",
     "valor": 1
    },
    {
     "alvo": "d20.ataque_contra",
     "operacao": "subtrair",
     "valor": 1
    }
   ],
   "cobertura": "parcial"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "d20.pericia.Investigação",
     "operacao": "somar",
     "valor": 1
    },
    {
     "alvo": "d20.pericia.Luta",
     "operacao": "somar",
     "valor": 1
    },
    {
     "alvo": "d20.pericia.Percepção",
     "operacao": "somar",
     "valor": 1
    },
    {
     "alvo": "d20.pericia.Pontaria",
     "operacao": "somar",
     "valor": 1
    },
    {
     "alvo": "d20.ataque_contra",
     "operacao": "subtrair",
     "valor": 1
    },
    {
     "alvo": "defesa",
     "operacao": "somar",
     "valor": 10
    },
    {
     "alvo": "pericia.Reflexos",
     "operacao": "somar",
     "valor": 10
    },
    {
     "alvo": "imunidade.surpreendido",
     "operacao": "conceder_imunidade"
    },
    {
     "alvo": "imunidade.desprevenido",
     "operacao": "conceder_imunidade"
    }
   ],
   "cobertura": "parcial"
  }
 },
 "rit_embaralhar": {
  "normal": {
   "efeitos": [
    {
     "alvo": "defesa",
     "operacao": "somar",
     "valor": 6
    }
   ],
   "cobertura": "parcial"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "defesa",
     "operacao": "somar",
     "valor": 10
    }
   ],
   "cobertura": "parcial"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "defesa",
     "operacao": "somar",
     "valor": 16
    }
   ],
   "cobertura": "parcial"
  }
 },
 "rit_protecao_contra_rituais": {
  "normal": {
   "efeitos": [
    {
     "alvo": "resistencia.paranormal",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "teste_vs_ritual",
     "operacao": "somar",
     "valor": 5
    }
   ],
   "cobertura": "total"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "resistencia.paranormal",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "teste_vs_ritual",
     "operacao": "somar",
     "valor": 5
    }
   ],
   "cobertura": "total"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "resistencia.paranormal",
     "operacao": "somar",
     "valor": 10
    },
    {
     "alvo": "teste_vs_ritual",
     "operacao": "somar",
     "valor": 10
    }
   ],
   "cobertura": "total"
  }
 },
 "rit_odio_incontrolavel": {
  "normal": {
   "efeitos": [
    {
     "alvo": "ataque.corpo",
     "operacao": "somar",
     "valor": 2
    },
    {
     "alvo": "dano.corpo",
     "operacao": "somar",
     "valor": 2
    },
    {
     "alvo": "resistencia.balistico",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "resistencia.corte",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "resistencia.impacto",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "resistencia.perfuracao",
     "operacao": "somar",
     "valor": 5
    }
   ],
   "cobertura": "parcial"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "ataque.corpo",
     "operacao": "somar",
     "valor": 2
    },
    {
     "alvo": "dano.corpo",
     "operacao": "somar",
     "valor": 2
    },
    {
     "alvo": "resistencia.balistico",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "resistencia.corte",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "resistencia.impacto",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "resistencia.perfuracao",
     "operacao": "somar",
     "valor": 5
    }
   ],
   "cobertura": "parcial"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "ataque.corpo",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "dano.corpo",
     "operacao": "somar",
     "valor": 5
    }
   ],
   "cobertura": "parcial"
  }
 },
 "rit_velocidade_mortal": {
  "normal": {
   "efeitos": [
    {
     "alvo": "acao.movimento",
     "operacao": "conceder_acao",
     "valor": 1
    }
   ],
   "cobertura": "parcial"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "acao.padrao",
     "operacao": "conceder_acao",
     "valor": 1
    }
   ],
   "cobertura": "parcial"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "acao.padrao",
     "operacao": "conceder_acao",
     "valor": 1
    }
   ],
   "cobertura": "parcial"
  }
 },
 "rit_forma_monstruosa": {
  "normal": {
   "efeitos": [
    {
     "alvo": "ataque.corpo",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "dano.corpo",
     "operacao": "somar",
     "valor": 5
    }
   ],
   "cobertura": "parcial"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "ataque.corpo",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "dano.corpo",
     "operacao": "somar",
     "valor": 5
    },
    {
     "alvo": "imunidade.atordoado",
     "operacao": "conceder_imunidade"
    },
    {
     "alvo": "imunidade.envenenado",
     "operacao": "conceder_imunidade"
    }
   ],
   "cobertura": "parcial"
  },
  "verdadeira": {
   "efeitos": [
    {
     "alvo": "ataque.corpo",
     "operacao": "somar",
     "valor": 10
    },
    {
     "alvo": "dano.corpo",
     "operacao": "somar",
     "valor": 10
    },
    {
     "alvo": "imunidade.atordoado",
     "operacao": "conceder_imunidade"
    },
    {
     "alvo": "imunidade.envenenado",
     "operacao": "conceder_imunidade"
    }
   ],
   "cobertura": "parcial"
  }
 },
 "rit_definhar": {
  "normal": {
   "porResultado": {
    "falha": [
     {
      "alvo": "condicao",
      "operacao": "aplicar_condicao",
      "valor": "con_fatigado"
     }
    ],
    "passa": [
     {
      "alvo": "condicao",
      "operacao": "aplicar_condicao",
      "valor": "con_vulneravel"
     }
    ]
   },
   "cobertura": "total"
  },
  "discente": {
   "porResultado": {
    "falha": [
     {
      "alvo": "condicao",
      "operacao": "aplicar_condicao",
      "valor": "con_exausto"
     }
    ],
    "passa": [
     {
      "alvo": "condicao",
      "operacao": "aplicar_condicao",
      "valor": "con_fatigado"
     }
    ]
   },
   "cobertura": "total"
  },
  "verdadeira": {
   "porResultado": {
    "falha": [
     {
      "alvo": "condicao",
      "operacao": "aplicar_condicao",
      "valor": "con_exausto"
     }
    ],
    "passa": [
     {
      "alvo": "condicao",
      "operacao": "aplicar_condicao",
      "valor": "con_fatigado"
     }
    ]
   },
   "cobertura": "total"
  }
 },
 "rit_tela_de_ruido": {
  "normal": {
   "efeitos": [
    {
     "alvo": "escudo.fisico",
     "operacao": "somar",
     "valor": 30
    }
   ],
   "cobertura": "parcial"
  },
  "discente": {
   "efeitos": [
    {
     "alvo": "escudo.fisico",
     "operacao": "somar",
     "valor": 60
    }
   ],
   "cobertura": "parcial"
  }
 }
};
