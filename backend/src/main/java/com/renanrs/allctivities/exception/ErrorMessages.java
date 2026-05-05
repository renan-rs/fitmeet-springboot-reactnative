package com.renanrs.allctivities.exception;

public final class ErrorMessages {

    private ErrorMessages() {}

    // ── E1–E19 (códigos oficiais da especificação) ────────────────────────────
    // Field validation
    public static final String E1  = "Informe os campos obrigatórios corretamente.";
    public static final String E2  = "A imagem deve ser um arquivo PNG ou JPG.";

    // Users
    public static final String E3  = "O e-mail ou CPF informado já pertence a outro usuário.";
    public static final String E4  = "Usuário não encontrado.";
    public static final String E5  = "Senha incorreta.";
    public static final String E6  = "Esta conta foi desativada e não pode ser utilizada.";

    // Activities
    public static final String E7  = "Você já se registrou nesta atividade.";
    public static final String E8  = "O criador da atividade não pode se inscrever como um participante.";
    public static final String E9  = "Apenas participantes aprovados na atividade podem fazer check-in.";
    public static final String E10 = "Código de confirmação incorreto.";
    public static final String E11 = "Você já confirmou sua participação nesta atividade.";
    public static final String E12 = "Não é possível se inscrever em uma atividade concluída.";
    public static final String E13 = "Não é possível confirmar presença em uma atividade concluída.";
    public static final String E14 = "Apenas o criador da atividade pode editá-la.";
    public static final String E15 = "Apenas o criador da atividade pode exclui-la.";
    public static final String E16 = "Apenas o criador da atividade pode aprovar ou negar participantes.";
    public static final String E17 = "Apenas o criador da atividade pode concluí-la.";
    public static final String E18 = "Não é possível cancelar a inscrição, pois sua presença já foi confirmada.";

    // Auth
    public static final String E19 = "Autenticação necessária.";

    // ── Field size/format ─────────────────────────────────────────────────────
    public static final String NAME_SIZE           = "O nome deve ter entre 3 e 70 caracteres.";
    public static final String NAME_INVALID_CHARS  = "O nome deve conter apenas letras, espaços, pontos e hifens.";
    public static final String NAME_REPEATED_CHARS = "O nome não pode ter o mesmo caractere repetido 3 ou mais vezes seguidas.";
    public static final String EMAIL_INVALID    = "Informe um e-mail válido.";
    public static final String EMAIL_SIZE       = "O e-mail deve ter no máximo 255 caracteres.";
    public static final String PASSWORD_SIZE    = "A senha deve ter entre 6 e 255 caracteres.";
    public static final String TITLE_SIZE       = "O título deve ter entre 5 e 70 caracteres.";
    public static final String DESCRIPTION_SIZE    = "A descrição deve ter entre 5 e 255 caracteres.";
    public static final String CONFIRMATION_CODE_SIZE = "O código de confirmação deve ter exatamente 6 caracteres.";
    public static final String CPF_INVALID            = "CPF inválido.";
    public static final String INVALID_PATH_ID        = "O parâmetro id deve ser um UUID válido.";

    // ── Extras ────────────────────────────────────────────────────────────────
    public static final String E500                      = "Erro inesperado.";
    public static final String TOKEN_INVALID             = "Token de autenticação inválido ou expirado.";
    public static final String ACESSO_NEGADO             = "Você não tem permissão para acessar este recurso.";
    public static final String ATIVIDADE_NAO_ENCONTRADA  = "Atividade não encontrada.";
    public static final String TIPO_NAO_ENCONTRADO       = "Tipo de atividade não encontrado.";
    public static final String PARTICIPANTE_NAO_ENCONTRADO = "Participante não encontrado.";
    // public static final String ATIVIDADE_MIN_HORAS = "A atividade deve ser agendada para pelo menos 4 horas a partir de agora.";
    public static final String ATIVIDADE_MIN_HORAS       = "A atividade deve ser agendada para uma data futura.";
    public static final String ATIVIDADE_JA_OCORREU      = "Não é possível se inscrever em uma atividade concluída (ou que está ocorrendo).";
    public static final String ATIVIDADE_CONCLUIR_ANTES_DATA = "Não é possível concluir uma atividade antes da data agendada.";
    public static final String ATIVIDADE_JA_CONCLUIDA        = "Não é possível editar uma atividade que já foi concluída.";
    public static final String ATIVIDADE_JA_FOI_CONCLUIDA    = "Essa atividade já foi concluída.";
    public static final String CHECKIN_ANTES_DO_EVENTO   = "O check-in só é permitido a partir da data e hora do evento.";
    public static final String NAO_INSCRITO              = "Você não se inscreveu nesta atividade.";
    public static final String UPLOAD_FALHOU             = "Falha ao fazer upload da imagem.";
    public static final String DATE_INVALID              = "Data inválida.";
    public static final String ADDRESS_INVALID           = "Endereço inválido.";
}
