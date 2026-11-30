return {
  -- register NvimTreeOpen so the startup autocmd can lazy-load nvim-tree
  {
    "nvim-tree/nvim-tree.lua",
    cmd = { "NvimTreeToggle", "NvimTreeFocus", "NvimTreeOpen" },
  },

  {
    "folke/which-key.nvim",
    lazy = false,
    opts = {
      delay = 0,
      defer = function()
        return true
      end,
    },
    config = function(_, opts)
      if vim.g.base46_cache then
        local cache = vim.g.base46_cache .. "whichkey"
        if vim.fn.filereadable(cache) == 1 then
          dofile(cache)
        end
      end

      require("which-key").setup(opts)

      local State = require "which-key.state"
      local Triggers = require "which-key.triggers"

      local execute = State.execute
      State.execute = function(state, key, node)
        if key == "<Space>" and node == nil then
          local mode = state.mode
          Triggers.suspended[mode] = nil
          Triggers.attach(mode)
          return
        end
        return execute(state, key, node)
      end
    end,
  },

  {
    "stevearc/conform.nvim",
    -- event = 'BufWritePre', -- uncomment for format on save
    opts = require "configs.conform",
  },

  -- These are some examples, uncomment them if you want to see them work!
  {
    "neovim/nvim-lspconfig",
    config = function()
      require "configs.lspconfig"
    end,
  },

  -- test new blink
  -- { import = "nvchad.blink.lazyspec" },

  -- {
  -- 	"nvim-treesitter/nvim-treesitter",
  -- 	opts = {
  -- 		ensure_installed = {
  -- 			"vim", "lua", "vimdoc",
  --      "html", "css"
  -- 		},
  -- 	},
  -- },
}
